import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  PROFILE,
  ABOUT_HIGHLIGHTS,
  SKILL_CATEGORIES,
  EDUCATION_DATA,
  CERTIFICATIONS_DATA,
  FEATURED_PROJECT_META,
  FALLBACK_REPOS,
  HIDDEN_REPOS,
  PROJECT_ORDER,
  LEADERSHIP_DATA,
  SOCIAL_IMPACT_DATA,
} from '../data/portfolioData';

const STORAGE_KEY = 'krm_portfolio_cms_v1';
const UPDATED_AT_KEY = 'krm_portfolio_updated_at_v1';
const PIN_STORAGE_KEY = 'krm_admin_pin_v2';
const DEFAULT_PIN = 'kr06abcd@';
const API_BASE = import.meta.env.VITE_API_URL || '';

export const DEFAULT_PORTFOLIO_STATE = {
  profile: PROFILE,
  aboutHighlights: ABOUT_HIGHLIGHTS,
  skillCategories: SKILL_CATEGORIES,
  education: EDUCATION_DATA,
  certifications: CERTIFICATIONS_DATA,
  featuredProjects: FEATURED_PROJECT_META,
  fallbackRepos: FALLBACK_REPOS,
  hiddenRepos: HIDDEN_REPOS || [],
  projectOrder: PROJECT_ORDER || [],
  leadership: LEADERSHIP_DATA,
  socialImpact: SOCIAL_IMPACT_DATA,
};

function mergePortfolioState(parsed) {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_PORTFOLIO_STATE;
  return {
    ...DEFAULT_PORTFOLIO_STATE,
    ...parsed,
    profile: {
      ...DEFAULT_PORTFOLIO_STATE.profile,
      ...(parsed.profile || {}),
      socials: {
        ...DEFAULT_PORTFOLIO_STATE.profile.socials,
        ...(parsed.profile?.socials || {}),
      },
    },
  };
}

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_PORTFOLIO_STATE;
    return mergePortfolioState(JSON.parse(saved));
  } catch {
    return DEFAULT_PORTFOLIO_STATE;
  }
}

function saveLocalCache(nextData, updatedAt) {
  try {
    // Never store multi-MB base64 PDFs in localStorage (5MB browser quota)
    const lightCopy =
      nextData?.profile?.cvUrl?.startsWith('data:')
        ? {
            ...nextData,
            profile: {
              ...nextData.profile,
              cvUrl: '/api/cv',
            },
          }
        : nextData;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lightCopy));
    if (updatedAt) localStorage.setItem(UPDATED_AT_KEY, updatedAt);
  } catch {
    // If localStorage is full, MongoDB still holds the authoritative copy
  }
}

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(loadInitialState);
  const [dbStatus, setDbStatus] = useState('connecting'); // connecting | connected | saving | offline | error
  const [dbError, setDbError] = useState('');

  const dataRef = useRef(data);
  dataRef.current = data;
  const isSavingRef = useRef(false);

  const lastUpdatedAtRef = useRef(
    (() => {
      try {
        return localStorage.getItem(UPDATED_AT_KEY) || '';
      } catch {
        return '';
      }
    })()
  );

  const channelRef = useRef(null);

  const getAdminPin = useCallback(() => {
    try {
      return localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_PIN;
    } catch {
      return DEFAULT_PIN;
    }
  }, []);

  const broadcastUpdate = useCallback((nextData, updatedAt) => {
    try {
      channelRef.current?.postMessage({ type: 'PORTFOLIO_UPDATED', data: nextData, updatedAt });
    } catch {
      // ignore if BroadcastChannel unsupported
    }
  }, []);

  const syncToMongo = useCallback(
    async (payload) => {
      isSavingRef.current = true;
      setDbStatus('saving');
      setDbError('');
      try {
        const res = await fetch(`${API_BASE}/api/portfolio`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-pin': getAdminPin(),
          },
          body: JSON.stringify({ data: payload }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.ok) {
          throw new Error(json.error || `Sync failed (${res.status})`);
        }

        const finalData =
          json.cvUrl && payload.profile?.cvUrl !== json.cvUrl
            ? { ...payload, profile: { ...payload.profile, cvUrl: json.cvUrl } }
            : payload;

        if (json.updatedAt) {
          lastUpdatedAtRef.current = json.updatedAt;
        }

        dataRef.current = finalData;
        setData(finalData);
        saveLocalCache(finalData, json.updatedAt);
        broadcastUpdate(finalData, json.updatedAt);
        setDbStatus('connected');
        return { ok: true };
      } catch (err) {
        setDbStatus('error');
        setDbError(err.message || 'Unable to reach MongoDB API');
        return { ok: false, error: err.message };
      } finally {
        isSavingRef.current = false;
      }
    },
    [getAdminPin, broadcastUpdate]
  );

  const fetchFromMongo = useCallback(async (seedIfEmpty = false) => {
    if (isSavingRef.current) return;
    try {
      const res = await fetch(`${API_BASE}/api/portfolio`, { cache: 'no-store' });
      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch {
        throw new Error(`API returned non-JSON (HTTP ${res.status})`);
      }

      if (!res.ok || !json?.ok) {
        setDbStatus('error');
        setDbError(json?.error || `HTTP ${res.status}`);
        return;
      }

      setDbStatus('connected');
      setDbError('');
      if (json.data) {
        if (json.updatedAt && json.updatedAt !== lastUpdatedAtRef.current) {
          const merged = mergePortfolioState(json.data);
          lastUpdatedAtRef.current = json.updatedAt;
          dataRef.current = merged;
          setData(merged);
          saveLocalCache(merged, json.updatedAt);
        }
      } else if (seedIfEmpty) {
        // MongoDB is empty — auto-seed current portfolio data into MongoDB
        syncToMongo(dataRef.current);
      }
    } catch (err) {
      setDbStatus('offline');
      setDbError(err?.message || 'Cannot reach /api/portfolio');
    }
  }, [syncToMongo]);

  // Initial fast background fetch + cross-tab instant auto-refresh + focus refresh
  useEffect(() => {
    fetchFromMongo(true);

    let bc = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('krm_portfolio_sync');
      channelRef.current = bc;
      bc.onmessage = (event) => {
        if (event.data?.type === 'PORTFOLIO_UPDATED' && event.data.data) {
          const merged = mergePortfolioState(event.data.data);
          if (event.data.updatedAt) lastUpdatedAtRef.current = event.data.updatedAt;
          dataRef.current = merged;
          setData(merged);
        }
      };
    }

    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const merged = mergePortfolioState(JSON.parse(e.newValue));
          dataRef.current = merged;
          setData(merged);
        } catch {
          // ignore
        }
      }
    };

    const onFocus = () => {
      fetchFromMongo(false);
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchFromMongo(false);
      }
    };

    // Lightweight background sync every 10s when tab is visible so Admin edits appear automatically
    const pollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchFromMongo(false);
      }
    }, 10000);

    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(pollTimer);
      bc?.close();
      channelRef.current = null;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [fetchFromMongo]);

  // Preload key profile images immediately for instant rendering
  useEffect(() => {
    ['/images/propic2.png', '/images/propic.png'].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const updateSection = useCallback(
    (sectionKey, updater) => {
      const current = dataRef.current;
      const next = {
        ...current,
        [sectionKey]: typeof updater === 'function' ? updater(current[sectionKey]) : updater,
      };
      dataRef.current = next;
      setData(next);
      saveLocalCache(next);
      broadcastUpdate(next);
      syncToMongo(next);
    },
    [broadcastUpdate, syncToMongo]
  );

  const setAdminPin = useCallback(
    async (newPin) => {
      const currentPin = getAdminPin();
      try {
        localStorage.setItem(PIN_STORAGE_KEY, newPin);
      } catch {
        // ignore
      }
      try {
        await fetch(`${API_BASE}/api/admin/pin`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-pin': currentPin,
          },
          body: JSON.stringify({ newPin }),
        });
      } catch {
        // ignore if offline
      }
    },
    [getAdminPin]
  );

  return (
    <PortfolioContext.Provider
      value={{
        data,
        dbStatus,
        dbError,
        updateSection,
        getAdminPin,
        setAdminPin,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
