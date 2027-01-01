import { useState, useEffect, useCallback, useMemo } from 'react';
import BentoTile from './BentoTile';
import { usePortfolio } from '../context/PortfolioContext';
import { resolveProjectMeta, normalizeProjectCategory, sortReposByOrder, findProjectMeta } from '../data/portfolioData';

const CACHE_KEY = 'krm_github_projects_v3';
const CACHE_TTL = 60 * 60 * 1000;
const ITEMS_PER_PAGE = 6;
const API_BASE = import.meta.env.VITE_API_URL || '';

function getCached() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp < CACHE_TTL && Array.isArray(data)) return data;
    localStorage.removeItem(CACHE_KEY);
    return null;
  } catch {
    return null;
  }
}

function setCached(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {
    // ignore
  }
}

function getRepoDisplay(repo, meta, profile) {
  const title = meta.title || repo.name.replace(/[-_]/g, ' ');
  const description =
    meta.description ||
    repo.description ||
    'Software engineering project built with clean structure and modern tooling.';
  const tags = meta.tags || (repo.language ? [repo.language] : ['Software']);
  const hasExplicitRepoUrl = Object.prototype.hasOwnProperty.call(meta, 'repoUrl');
  const repoUrl = hasExplicitRepoUrl
    ? meta.repoUrl && meta.repoUrl.trim()
      ? meta.repoUrl.trim()
      : null
    : repo.html_url || null;
  const liveUrl = meta.liveUrl && meta.liveUrl.trim() ? meta.liveUrl.trim() : null;
  const ogImage = `https://opengraph.githubassets.com/1/${repo.owner?.login || profile.githubUsername}/${repo.name}`;
  const updated = repo.updated_at
    ? new Date(repo.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
    : meta.year || 'Custom';

  return { title, description, tags, repoUrl, liveUrl, ogImage, image: meta.image || ogImage, updated };
}

function CompactProjectCard({ repo, meta, profile, onSelect }) {
  const info = getRepoDisplay(repo, meta, profile);
  const [imgSrc, setImgSrc] = useState(info.image);

  useEffect(() => {
    setImgSrc(info.image);
  }, [info.image]);

  return (
    <div
      role="button"
      tabIndex={0}
      className="bento-tile project-compact-card"
      onClick={() => onSelect({ repo, meta, info, imgSrc })}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect({ repo, meta, info, imgSrc });
        }
      }}
    >
      <div className="project-compact-media">
        <img
          src={imgSrc}
          alt={info.title}
          decoding="async"
          onError={() => {
            if (imgSrc !== info.ogImage) setImgSrc(info.ogImage);
            else setImgSrc('/images/projects/portfolio_hero.png');
          }}
        />
        {meta.clientProject && (
          <span className="project-bento-badge">
            <i className="fa-solid fa-briefcase" style={{ fontSize: '0.66rem' }} />
            Client Project
          </span>
        )}
      </div>

      <div className="project-compact-body">
        <h3 className="project-compact-title">{info.title}</h3>
        <p className="project-compact-desc">{info.description}</p>

        <div className="chip-wrap" style={{ marginBottom: 12 }}>
          {info.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="chip chip-muted" style={{ padding: '3px 8px', fontSize: '0.7rem' }}>
              {tag}
            </span>
          ))}
          {info.tags.length > 3 && (
            <span className="chip chip-muted" style={{ padding: '3px 8px', fontSize: '0.7rem' }}>
              +{info.tags.length - 3}
            </span>
          )}
        </div>

        <div className="project-compact-foot">
          <span>{info.updated}</span>
          <span className="project-compact-more">
            Details <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '0.68rem', marginLeft: 3 }} />
          </span>
        </div>
      </div>
    </div>
  );
}

function ProjectDetailModal({ item, projectReviews = [], onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  if (!item) return null;
  const { repo, meta, info, imgSrc } = item;

  return (
    <div className="project-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={info.title}>
      <div className="project-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="project-modal-media" style={{ position: 'relative' }}>
          <img src={imgSrc} alt={info.title} />
          {meta.clientProject && (
            <span className="project-bento-badge">
              <i className="fa-solid fa-briefcase" style={{ fontSize: '0.66rem' }} />
              Client Project
            </span>
          )}
        </div>

        <div className="project-modal-body">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span className="tile-kicker" style={{ marginBottom: 0 }}>
              {meta.category || repo.language || 'Project'}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              · Updated {info.updated}
            </span>
          </div>

          <h2 className="project-modal-title">{info.title}</h2>
          <p className="project-modal-desc">{info.description}</p>

          <div className="chip-wrap" style={{ marginBottom: 22 }}>
            {info.tags.map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
          </div>

          {projectReviews.length > 0 && (
            <div className="modal-reviews-box">
              <span className="tile-kicker" style={{ marginBottom: 10 }}>
                <i className="fa-solid fa-star" />
                Client Review
              </span>
              {projectReviews.map((rev) => (
                <div className="modal-review-item" key={rev._id || rev.clientName}>
                  <div className="review-card-stars" style={{ marginBottom: 6 }}>
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <i key={i} className="fa-solid fa-star" />
                    ))}
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    &ldquo;{rev.message}&rdquo;
                  </p>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                    {rev.clientName}
                    {(rev.role || rev.company) && (
                      <span style={{ color: 'var(--text-muted)', fontWeight: 400, marginLeft: 6 }}>
                        · {[rev.role, rev.company].filter(Boolean).join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {info.liveUrl && (
            <div className="project-modal-actions">
              <a
                href={info.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-copper"
              >
                <i className="fa-solid fa-arrow-up-right-from-square" />
                Live Demo
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function WorkStudio() {
  const { data } = usePortfolio();
  const { profile, featuredProjects, fallbackRepos, hiddenRepos = [], projectOrder = [] } = data;

  const [githubRepos, setGithubRepos] = useState(() => getCached() || fallbackRepos || []);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [approvedReviews, setApprovedReviews] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/reviews`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.ok && Array.isArray(json.reviews)) {
          setApprovedReviews(json.reviews);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const [isFallback, setIsFallback] = useState(false);

  const loadRepos = useCallback(async (force = false) => {
    if (force) setLoading(true);
    setIsFallback(false);
    const apiUrl = `https://api.github.com/users/${profile.githubUsername}/repos?sort=updated&per_page=100`;

    try {
      if (!force) {
        const cached = getCached();
        if (cached) {
          setGithubRepos(cached);
          return;
        }
      }

      const res = await fetch(apiUrl);
      if (!res.ok) throw new Error('GitHub API error');
      const raw = await res.json();
      const cleaned = raw.filter(
        (r) => !r.fork && r.name.toLowerCase() !== profile.githubUsername.toLowerCase()
      );

      const finalData = cleaned.length > 0 ? cleaned : fallbackRepos;
      setCached(finalData);
      setGithubRepos(finalData);
    } catch {
      setGithubRepos((prev) => (prev.length > 0 ? prev : fallbackRepos));
      setIsFallback(true);
    } finally {
      setLoading(false);
    }
  }, [profile.githubUsername, fallbackRepos]);

  useEffect(() => {
    loadRepos(false);
  }, [loadRepos]);

  // Merge custom admin-added projects that aren't in GitHub yet, sorted strictly latest first
  const mergedRepos = useMemo(() => {
    const normalizeKey = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const existingNames = new Set(githubRepos.map((r) => normalizeKey(r.name)));
    const customOnly = Object.entries(featuredProjects)
      .filter(([key]) => !existingNames.has(normalizeKey(key)))
      .map(([key, meta]) => ({
        id: `custom-${key}`,
        name: key,
        html_url: meta.repoUrl || `${profile.socials.github}/${key}`,
        homepage: meta.liveUrl || '',
        language: meta.tags?.[0] || 'Project',
        updated_at: meta.createdAt
          ? new Date(meta.createdAt).toISOString()
          : `${meta.year || new Date().getFullYear()}-12-31T00:00:00Z`,
        owner: { login: profile.githubUsername },
      }));

    const hiddenSet = new Set(hiddenRepos);
    const combined = [...customOnly, ...githubRepos].filter((r) => !hiddenSet.has(r.name));
    return sortReposByOrder(combined, projectOrder, featuredProjects);
  }, [githubRepos, featuredProjects, hiddenRepos, projectOrder, profile]);

  const getMetaForRepo = useCallback(
    (repoName) => resolveProjectMeta(repoName, findProjectMeta(featuredProjects, repoName)),
    [featuredProjects]
  );

  const clientProjectCount = useMemo(
    () => mergedRepos.filter((r) => getMetaForRepo(r.name)?.clientProject).length,
    [mergedRepos, getMetaForRepo]
  );

  const getCategoryForRepo = useCallback(
    (repo) => {
      const meta = getMetaForRepo(repo.name);
      return normalizeProjectCategory(meta?.category, meta?.tags, repo.language);
    },
    [getMetaForRepo]
  );

  const FIXED_CATEGORIES = ['Full-Stack', 'Web Apps', 'Mobile'];

  const visibleRepos = useMemo(() => {
    if (filter === 'all') return mergedRepos;
    if (filter === 'client') {
      return mergedRepos.filter((r) => getMetaForRepo(r.name)?.clientProject);
    }
    return mergedRepos.filter((r) => getCategoryForRepo(r) === filter);
  }, [mergedRepos, filter, getMetaForRepo, getCategoryForRepo]);

  const totalPages = Math.max(1, Math.ceil(visibleRepos.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const paginatedRepos = visibleRepos.slice(
    safePage * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE + ITEMS_PER_PAGE
  );

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setPage(0);
  };

  return (
    <div className="studio-view">
      <BentoTile className="view-header-tile">
        <div>
          <span className="tile-kicker">
            <i className="fa-solid fa-code" />
            Work Archive · Live GitHub Sync
          </span>
          <h1 className="view-title">Selected Projects &amp; Code</h1>
          <p className="view-subtitle">
            Click any project card to view full details, tech stack, and live previews.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => loadRepos(true)}
            disabled={loading}
          >
            <i className={`fa-solid fa-arrows-rotate${loading ? ' fa-spin' : ''}`} />
            Sync GitHub
          </button>
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-copper btn-sm"
          >
            <i className="fa-brands fa-github" />
            GitHub Profile
          </a>
        </div>
      </BentoTile>

      {/* FILTER + PAGINATION ARROWS BAR */}
      <BentoTile className="projects-controls-bar">
        <div className="spotlight-tabs">
          <button
            type="button"
            className={`spotlight-tab${filter === 'all' ? ' active' : ''}`}
            onClick={() => handleFilterChange('all')}
          >
            All ({mergedRepos.length})
          </button>
          {clientProjectCount > 0 && (
            <button
              type="button"
              className={`spotlight-tab${filter === 'client' ? ' active' : ''}`}
              onClick={() => handleFilterChange('client')}
            >
              Client Projects ({clientProjectCount})
            </button>
          )}
          {FIXED_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`spotlight-tab${filter === cat ? ' active' : ''}`}
              onClick={() => handleFilterChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="projects-pager">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
              aria-label="Previous projects page"
              title="Previous"
            >
              <i className="fa-solid fa-chevron-left" />
            </button>
            <span className="pager-label">
              {safePage + 1} / {totalPages}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={safePage >= totalPages - 1}
              aria-label="Next projects page"
              title="Next"
            >
              <i className="fa-solid fa-chevron-right" />
            </button>
          </div>
        )}
      </BentoTile>

      {loading ? (
        <BentoTile style={{ textAlign: 'center', padding: 56 }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '1.6rem', color: 'var(--accent-copper)', marginBottom: 10 }} />
          <p style={{ color: 'var(--text-secondary)' }}>Syncing live repositories...</p>
        </BentoTile>
      ) : (
        <>
          <div className="projects-compact-grid" key={`${filter}-${safePage}`}>
            {paginatedRepos.map((repo) => (
              <CompactProjectCard
                key={repo.id || repo.name}
                repo={repo}
                meta={getMetaForRepo(repo.name)}
                profile={profile}
                onSelect={setSelectedProject}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="projects-bottom-pager">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={safePage === 0}
              >
                <i className="fa-solid fa-arrow-left" />
                Prev
              </button>

              <div className="pager-dots">
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`pager-dot${safePage === idx ? ' active' : ''}`}
                    onClick={() => setPage(idx)}
                    aria-label={`Go to page ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={safePage >= totalPages - 1}
              >
                Next
                <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          )}
        </>
      )}

      {isFallback && !loading && (
        <p style={{ marginTop: 14, textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Showing curated repositories (GitHub API rate limit / offline fallback).
        </p>
      )}

      {selectedProject && (
        <ProjectDetailModal
          item={selectedProject}
          projectReviews={approvedReviews.filter((rev) => {
            const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const repoNorm = norm(selectedProject.repo?.name);
            const titleNorm = norm(selectedProject.info?.title);
            const revKeyNorm = norm(rev.projectKey);
            const revProjNorm = norm(rev.project);
            return (
              (revKeyNorm && (revKeyNorm === repoNorm || revKeyNorm === titleNorm)) ||
              (revProjNorm && (revProjNorm === titleNorm || revProjNorm === repoNorm))
            );
          })}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </div>
  );
}

export default WorkStudio;
