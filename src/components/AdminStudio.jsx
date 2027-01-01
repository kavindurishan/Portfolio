import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import BentoTile from './BentoTile';
import { usePortfolio } from '../context/PortfolioContext';
import { resolveProjectMeta, normalizeProjectCategory, sortReposByOrder } from '../data/portfolioData';

const ADMIN_TABS = [
  { id: 'projects', label: 'Projects', icon: 'fa-solid fa-code' },
  { id: 'skills', label: 'Skills', icon: 'fa-solid fa-layer-group' },
  { id: 'education', label: 'Education', icon: 'fa-solid fa-graduation-cap' },
  { id: 'certifications', label: 'Certifications', icon: 'fa-solid fa-certificate' },
  { id: 'leadership', label: 'Leadership & Impact', icon: 'fa-solid fa-users' },
  { id: 'reviews', label: 'Client Reviews', icon: 'fa-solid fa-star' },
  { id: 'profile', label: 'Profile & Settings', icon: 'fa-solid fa-user-gear' },
];

function AdminStudio({ onExit }) {
  const {
    data,
    dbStatus,
    dbError,
    updateSection,
    getAdminPin,
    setAdminPin,
  } = usePortfolio();

  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem('krm_admin_unlocked') === '1';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState('projects');
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pinInput.trim() === getAdminPin()) {
      setUnlocked(true);
      setPinError('');
      try {
        sessionStorage.setItem('krm_admin_unlocked', '1');
      } catch {
        // ignore
      }
    } else {
      setPinError('Incorrect password. Please try again.');
    }
  };

  const dbStatusLabel =
    dbStatus === 'connected'
      ? 'MongoDB Auto-Sync Active'
      : dbStatus === 'saving'
        ? 'Auto-saving to MongoDB...'
        : dbStatus === 'connecting'
          ? 'Connecting to MongoDB...'
          : dbStatus === 'error'
            ? `MongoDB Sync Error${dbError ? ` · ${dbError}` : ''}`
            : 'Local Cache Mode (API Offline)';

  if (!unlocked) {
    return (
      <div className="studio-view" style={{ maxWidth: 460, margin: '40px auto' }}>
        <BentoTile>
          <span className="tile-kicker">
            <i className="fa-solid fa-lock" />
            Protected Access
          </span>
          <h1 className="view-title" style={{ marginBottom: 8 }}>
            Admin Studio
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
            Enter your admin password to manage projects, skills, education, certifications, leadership, and profile settings.
          </p>

          <form onSubmit={handleUnlock}>
            <div className="form-group">
              <label htmlFor="admin-pin">Password</label>
              <input
                id="admin-pin"
                type="password"
                placeholder="Enter password..."
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                autoFocus
              />
            </div>
            {pinError && (
              <div className="form-feedback error" style={{ marginBottom: 14, marginTop: 0 }}>
                <i className="fa-solid fa-circle-exclamation" />
                <span>{pinError}</span>
              </div>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-copper" style={{ flex: 1 }}>
                <i className="fa-solid fa-unlock" />
                Unlock Admin
              </button>
              <button type="button" className="btn" onClick={onExit}>
                Back to Site
              </button>
            </div>
          </form>
        </BentoTile>
      </div>
    );
  }

  return (
    <div className="studio-view">
      {/* ADMIN HEADER + EXPORT BAR */}
      <BentoTile className="view-header-tile">
        <div>
          <span className="tile-kicker">
            <i className="fa-solid fa-database" />
            {dbStatusLabel}
          </span>
          <h1 className="view-title">Admin Studio</h1>
          <p className="view-subtitle">
            Add or edit items below — changes sync automatically to{' '}
            <strong style={{ color: 'var(--text-primary)' }}>MongoDB</strong> and update live right away.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="btn btn-sm" onClick={onExit}>
            <i className="fa-solid fa-arrow-left" />
            View Site
          </button>
        </div>
      </BentoTile>

      {toast && (
        <div className="form-feedback success" style={{ marginBottom: 18, marginTop: 0 }}>
          <i className="fa-solid fa-circle-check" />
          <span>{toast}</span>
        </div>
      )}

      {(dbStatus === 'error' || dbStatus === 'offline') && (
        <div className="form-feedback error" style={{ marginBottom: 18, marginTop: 0 }}>
          <i className="fa-solid fa-circle-exclamation" />
          <span>
            {dbStatus === 'error'
              ? `MongoDB error: ${dbError || 'Check connection / Admin PIN.'}`
              : `MongoDB API offline${dbError ? ` (${dbError})` : ''} — make sure MONGODB_URI is set in Vercel / .env.`}
          </span>
        </div>
      )}

      {/* SECTION TABS */}
      <BentoTile style={{ padding: '12px 16px', marginBottom: 18 }}>
        <div className="spotlight-tabs">
          {ADMIN_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`spotlight-tab${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <i className={tab.icon} style={{ marginRight: 6 }} />
              {tab.label}
            </button>
          ))}
        </div>
      </BentoTile>

      {/* TAB CONTENT */}
      {activeTab === 'projects' && (
        <ProjectsManager
          projects={data.featuredProjects}
          hiddenRepos={data.hiddenRepos || []}
          projectOrder={data.projectOrder || []}
          profile={data.profile}
          fallbackRepos={data.fallbackRepos}
          onSave={(next) => {
            updateSection('featuredProjects', next);
            notify('Projects updated live!');
          }}
          onSaveHidden={(nextHidden) => {
            updateSection('hiddenRepos', nextHidden);
            notify('Project visibility updated live!');
          }}
          onSaveOrder={(nextOrder) => {
            updateSection('projectOrder', nextOrder);
            notify('Project order updated live!');
          }}
        />
      )}

      {activeTab === 'skills' && (
        <SkillsManager
          categories={data.skillCategories}
          onSave={(next) => {
            updateSection('skillCategories', next);
            notify('Skills updated live!');
          }}
        />
      )}

      {activeTab === 'education' && (
        <EducationManager
          items={data.education}
          onSave={(next) => {
            updateSection('education', next);
            notify('Education updated live!');
          }}
        />
      )}

      {activeTab === 'certifications' && (
        <CertificationsManager
          items={data.certifications}
          onSave={(next) => {
            updateSection('certifications', next);
            notify('Certifications updated live!');
          }}
        />
      )}

      {activeTab === 'leadership' && (
        <LeadershipManager
          leadership={data.leadership}
          socialImpact={data.socialImpact}
          onSaveLeadership={(next) => {
            updateSection('leadership', next);
            notify('Leadership roles updated live!');
          }}
          onSaveImpact={(next) => {
            updateSection('socialImpact', next);
            notify('Social impact events updated live!');
          }}
        />
      )}

      {activeTab === 'reviews' && (
        <ReviewsManager
          adminPin={getAdminPin()}
          featuredProjects={data.featuredProjects}
          hiddenRepos={data.hiddenRepos || []}
          projectOrder={data.projectOrder || []}
          shortName={data.profile?.shortName || 'Kavindu Rishan'}
          onNotify={notify}
        />
      )}

      {activeTab === 'profile' && (
        <ProfileManager
          profile={data.profile}
          onSave={(next) => {
            updateSection('profile', next);
            notify('Profile updated live!');
          }}
          onChangePin={(newPin) => {
            setAdminPin(newPin);
            notify('Admin PIN updated!');
          }}
        />
      )}
    </div>
  );
}

/* ==========================================================================
   1. PROJECTS MANAGER
   ========================================================================== */

const PROJECT_CATEGORIES = [
  'Web Apps',
  'Full-Stack',
  'Mobile',
];

const EMPTY_PROJECT = {
  repoKey: '',
  title: '',
  category: 'Web Apps',
  year: new Date().getFullYear().toString(),
  image: '',
  description: '',
  tags: '',
  repoUrl: '',
  liveUrl: '',
  featured: true,
  clientProject: false,
};

function compressImageFile(file, maxWidth = 840, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL('image/webp', quality);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function ProjectsManager({
  projects,
  hiddenRepos,
  projectOrder,
  profile,
  fallbackRepos,
  onSave,
  onSaveHidden,
  onSaveOrder,
}) {
  const formTileRef = useRef(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [editingKey, setEditingKey] = useState(null);
  const [editingIsGitHub, setEditingIsGitHub] = useState(false);
  const [githubRepos, setGithubRepos] = useState([]);
  const [loadingGh, setLoadingGh] = useState(false);

  const loadGitHubRepos = useCallback(async (force = false) => {
    setLoadingGh(true);
    const cacheKey = 'krm_github_projects_v3';
    try {
      if (!force) {
        const raw = localStorage.getItem(cacheKey);
        if (raw) {
          const { data: cached, timestamp } = JSON.parse(raw);
          if (Date.now() - timestamp < 60 * 60 * 1000 && Array.isArray(cached)) {
            setGithubRepos(cached);
            setLoadingGh(false);
            return;
          }
        }
      }
      const res = await fetch(
        `https://api.github.com/users/${profile.githubUsername}/repos?sort=updated&per_page=100`
      );
      if (!res.ok) throw new Error('GitHub API');
      const raw = await res.json();
      const cleaned = raw.filter(
        (r) => !r.fork && r.name.toLowerCase() !== profile.githubUsername.toLowerCase()
      );
      localStorage.setItem(cacheKey, JSON.stringify({ data: cleaned, timestamp: Date.now() }));
      setGithubRepos(cleaned.length > 0 ? cleaned : fallbackRepos);
    } catch {
      setGithubRepos(fallbackRepos);
    } finally {
      setLoadingGh(false);
    }
  }, [profile.githubUsername, fallbackRepos]);

  useEffect(() => {
    loadGitHubRepos(false);
  }, [loadGitHubRepos]);

  const allUnifiedProjects = useMemo(() => {
    const ghMap = new Map(githubRepos.map((r) => [r.name, r]));
    const keys = new Set([...githubRepos.map((r) => r.name), ...Object.keys(projects)]);
    const hiddenSet = new Set(hiddenRepos);

    const mapped = Array.from(keys).map((key) => {
      const repo = ghMap.get(key);
      const rawMeta = projects[key];
      const meta = resolveProjectMeta(key, rawMeta || {});
      const ogImage = `https://opengraph.githubassets.com/1/${repo?.owner?.login || profile.githubUsername}/${key}`;
      const ts =
        rawMeta?.createdAt ||
        (repo?.pushed_at ? new Date(repo.pushed_at).getTime() : 0) ||
        (repo?.updated_at ? new Date(repo.updated_at).getTime() : 0) ||
        (rawMeta?.year ? new Date(`${rawMeta.year}-01-01`).getTime() : 0);

      return {
        key,
        name: key,
        isGitHub: Boolean(repo),
        hasCustomMeta: Boolean(rawMeta),
        isHidden: hiddenSet.has(key),
        title: meta?.title || key.replace(/[-_]/g, ' '),
        category: normalizeProjectCategory(meta?.category, meta?.tags, repo?.language),
        year:
          meta?.year ||
          (repo?.updated_at ? new Date(repo.updated_at).getFullYear().toString() : ''),
        image: meta?.image || ogImage,
        ogImage,
        description: meta?.description || repo?.description || '',
        tags: meta?.tags || (repo?.language ? [repo.language] : []),
        repoUrl:
          rawMeta && Object.prototype.hasOwnProperty.call(rawMeta, 'repoUrl')
            ? rawMeta.repoUrl || ''
            : repo?.html_url || '',
        liveUrl: meta?.liveUrl ? meta.liveUrl.trim() : '',
        featured: Boolean(meta?.featured),
        clientProject: Boolean(meta?.clientProject),
        ts,
      };
    });

    return sortReposByOrder(mapped, projectOrder, projects);
  }, [githubRepos, projects, hiddenRepos, projectOrder, profile]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setForm((p) => ({ ...p, image: compressed }));
    } catch {
      // ignore
    }
    e.target.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const key = (form.repoKey || form.title).trim().replace(/\s+/g, '-');
    if (!key || !form.title.trim()) return;

    const next = { ...projects };
    if (editingKey && editingKey !== key) {
      delete next[editingKey];
    }

    const normalizeUrl = (val) => {
      const v = (val || '').trim();
      if (!v) return undefined;
      return /^https?:\/\//i.test(v) ? v : `https://${v}`;
    };

    next[key] = {
      title: form.title.trim(),
      category: form.category.trim() || 'Software Project',
      year: form.year.trim() || new Date().getFullYear().toString(),
      image: form.image.trim() || '/images/projects/portfolio_hero.png',
      description: form.description.trim(),
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      repoUrl: normalizeUrl(form.repoUrl) || '',
      liveUrl: normalizeUrl(form.liveUrl) || '',
      featured: form.featured,
      clientProject: Boolean(form.clientProject),
      ...(editingIsGitHub
        ? {}
        : { createdAt: editingKey ? projects[editingKey]?.createdAt || Date.now() : Date.now() }),
    };

    onSave(next);
    setForm(EMPTY_PROJECT);
    setEditingKey(null);
    setEditingIsGitHub(false);
  };

  const startEdit = (item) => {
    setEditingKey(item.key);
    setEditingIsGitHub(Boolean(item.isGitHub));
    setForm({
      repoKey: item.key,
      title: item.title || '',
      category: item.category || '',
      year: item.year || '',
      image: item.image || '',
      description: item.description || '',
      tags: (item.tags || []).join(', '),
      repoUrl: item.repoUrl || '',
      liveUrl: item.liveUrl || '',
      featured: Boolean(item.featured),
      clientProject: Boolean(item.clientProject),
    });
    setTimeout(() => {
      formTileRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const toggleHide = (key) => {
    const exists = hiddenRepos.includes(key);
    const next = exists ? hiddenRepos.filter((k) => k !== key) : [...hiddenRepos, key];
    onSaveHidden(next);
  };

  const moveProject = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= allUnifiedProjects.length) return;
    const keys = allUnifiedProjects.map((p) => p.key);
    [keys[index], keys[targetIdx]] = [keys[targetIdx], keys[index]];
    onSaveOrder(keys);
  };

  const handleDelete = (item) => {
    if (item.isGitHub) {
      if (!item.hasCustomMeta) return;
      if (!window.confirm(`Remove custom edits for "${item.key}"? (Repo stays synced from GitHub)`)) return;
    } else {
      if (!window.confirm(`Delete custom project "${item.title}"?`)) return;
    }
    const next = { ...projects };
    delete next[item.key];
    onSave(next);
  };

  return (
    <div className="bento-mosaic">
      <div ref={formTileRef} className="span-6">
        <BentoTile>
          <span className="tile-kicker">
            {editingKey ? `Editing: ${editingKey}` : 'Add New Project'}
          </span>
          <form onSubmit={handleSubmit}>
          <div className="form-row-2">
            <div className="form-group">
              <label>Project Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Smart Expense Tracker"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>GitHub Repo Name (Key)</label>
              <input
                type="text"
                placeholder="e.g. Smart-Expense-Tracker"
                value={form.repoKey}
                onChange={(e) => setForm({ ...form, repoKey: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Year</label>
              <input
                type="text"
                placeholder="2026"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows="3"
              placeholder="What does this project do?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Tech Stack (comma separated)</label>
            <input
              type="text"
              placeholder="React, Node.js, MongoDB, Tailwind"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Live Demo URL (Optional)</label>
            <input
              type="text"
              placeholder="https://..."
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Project Image</label>
            <label className="admin-upload-box">
              {form.image ? (
                <div className="admin-upload-preview">
                  <img src={form.image} alt="Project preview" />
                  <span className="admin-upload-overlay">
                    <i className="fa-solid fa-cloud-arrow-up" />
                    Click to change image
                  </span>
                </div>
              ) : (
                <div className="admin-upload-empty">
                  <i className="fa-solid fa-cloud-arrow-up" />
                  <strong>Click to upload project image</strong>
                  <span>PNG, JPG or WebP</span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageUpload}
              />
            </label>
          </div>

          <label className="admin-checkbox-row">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            <span>Show in Overview Spotlight (Featured)</span>
          </label>

          <label className="admin-checkbox-row" style={{ marginTop: 8 }}>
            <input
              type="checkbox"
              checked={Boolean(form.clientProject)}
              onChange={(e) => setForm({ ...form, clientProject: e.target.checked })}
            />
            <span>Client-Based Project (Display Client Project badge)</span>
          </label>

          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button type="submit" className="btn btn-copper" style={{ flex: 1 }}>
              <i className={editingKey ? 'fa-solid fa-floppy-disk' : 'fa-solid fa-plus'} />
              {editingKey ? 'Save Changes' : 'Add Project'}
            </button>
            {editingKey && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setEditingKey(null);
                  setEditingIsGitHub(false);
                  setForm(EMPTY_PROJECT);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        </BentoTile>
      </div>

      <BentoTile className="span-6">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <span className="tile-kicker" style={{ marginBottom: 0 }}>
            All Projects ({allUnifiedProjects.length})
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => loadGitHubRepos(true)}
            disabled={loadingGh}
          >
            <i className={`fa-solid fa-arrows-rotate${loadingGh ? ' fa-spin' : ''}`} />
            Sync GitHub
          </button>
        </div>

        <div className="admin-item-list">
          {allUnifiedProjects.map((item, idx) => (
            <div
              className="admin-list-row"
              key={item.key}
              style={{
                opacity: item.isHidden ? 0.52 : 1,
                borderColor: editingKey === item.key ? 'var(--accent-copper)' : undefined,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 26, height: 26, fontSize: '0.7rem' }}
                  title="Move up"
                  disabled={idx === 0}
                  onClick={() => moveProject(idx, -1)}
                >
                  <i className="fa-solid fa-chevron-up" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 26, height: 26, fontSize: '0.7rem' }}
                  title="Move down"
                  disabled={idx === allUnifiedProjects.length - 1}
                  onClick={() => moveProject(idx, 1)}
                >
                  <i className="fa-solid fa-chevron-down" />
                </button>
              </div>
              <img
                src={item.image}
                alt={item.title}
                className="admin-thumb"
                onError={(e) => {
                  if (e.currentTarget.src !== item.ogImage) e.currentTarget.src = item.ogImage;
                  else e.currentTarget.src = '/images/projects/portfolio_hero.png';
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{item.title}</strong>
                <span>
                  {item.category}
                  {item.clientProject ? ' · Client Project' : ''}
                  {item.isGitHub ? ' · GitHub' : ' · Custom'}
                  {item.isHidden ? ' · Hidden' : ''}
                </span>
              </div>
              <div className="admin-row-actions">
                <button
                  type="button"
                  className="icon-btn"
                  title={item.isHidden ? 'Show on site' : 'Hide from site'}
                  onClick={() => toggleHide(item.key)}
                >
                  <i className={item.isHidden ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  title="Edit details & image"
                  onClick={() => startEdit(item)}
                >
                  <i className="fa-solid fa-pen" />
                </button>
                {(!item.isGitHub || item.hasCustomMeta) && (
                  <button
                    type="button"
                    className="icon-btn btn-danger-icon"
                    title={item.isGitHub ? 'Reset custom edits' : 'Delete project'}
                    onClick={() => handleDelete(item)}
                  >
                    <i className="fa-solid fa-trash" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </BentoTile>
    </div>
  );
}

/* ==========================================================================
   2. SKILLS MANAGER
   ========================================================================== */

function SkillsManager({ categories, onSave }) {
  const [newSkillText, setNewSkillText] = useState({});
  const [newCatTitle, setNewCatTitle] = useState('');

  const addSkill = (catIdx) => {
    const val = (newSkillText[catIdx] || '').trim();
    if (!val) return;
    const next = categories.map((cat, idx) =>
      idx === catIdx
        ? { ...cat, skills: [...cat.skills, { name: val, level: 'Proficient' }] }
        : cat
    );
    onSave(next);
    setNewSkillText((prev) => ({ ...prev, [catIdx]: '' }));
  };

  const removeSkill = (catIdx, skillName) => {
    const next = categories.map((cat, idx) =>
      idx === catIdx
        ? { ...cat, skills: cat.skills.filter((s) => s.name !== skillName) }
        : cat
    );
    onSave(next);
  };

  const addCategory = (e) => {
    e.preventDefault();
    if (!newCatTitle.trim()) return;
    onSave([
      ...categories,
      {
        title: newCatTitle.trim(),
        icon: 'fa-solid fa-sparkles',
        accent: 'indigo',
        skills: [],
      },
    ]);
    setNewCatTitle('');
  };

  return (
    <div className="bento-mosaic">
      {categories.map((cat, idx) => (
        <BentoTile className="span-6" key={cat.title}>
          <span className="tile-kicker">
            <i className={cat.icon} />
            {cat.title}
          </span>

          <div className="chip-wrap" style={{ marginBottom: 16 }}>
            {cat.skills.map((skill) => (
              <span key={skill.name} className="chip admin-removable-chip">
                {skill.name}
                <button
                  type="button"
                  aria-label={`Remove ${skill.name}`}
                  onClick={() => removeSkill(idx, skill.name)}
                >
                  &times;
                </button>
              </span>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="admin-inline-input"
              placeholder={`Add skill to ${cat.title}...`}
              value={newSkillText[idx] || ''}
              onChange={(e) =>
                setNewSkillText((prev) => ({ ...prev, [idx]: e.target.value }))
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill(idx);
                }
              }}
            />
            <button
              type="button"
              className="btn btn-copper btn-sm"
              onClick={() => addSkill(idx)}
            >
              Add
            </button>
          </div>
        </BentoTile>
      ))}

      <BentoTile className="span-12">
        <form onSubmit={addCategory} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="text"
            className="admin-inline-input"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Create a new skill category (e.g. Cloud & DevOps)..."
            value={newCatTitle}
            onChange={(e) => setNewCatTitle(e.target.value)}
          />
          <button type="submit" className="btn btn-copper btn-sm">
            <i className="fa-solid fa-plus" />
            Add Category
          </button>
        </form>
      </BentoTile>
    </div>
  );
}

/* ==========================================================================
   3. EDUCATION MANAGER
   ========================================================================== */

const EMPTY_EDU = {
  title: '',
  institution: '',
  location: 'Sri Lanka',
  date: '',
  status: 'Completed',
  logo: '/images/SLIIT.png',
  description: '',
  highlights: '',
};

function EducationManager({ items, onSave }) {
  const [form, setForm] = useState(EMPTY_EDU);
  const [editIdx, setEditIdx] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.institution.trim()) return;
    const entry = {
      ...form,
      highlights: form.highlights
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const next =
      editIdx !== null
        ? items.map((it, i) => (i === editIdx ? entry : it))
        : [entry, ...items];
    onSave(next);
    setForm(EMPTY_EDU);
    setEditIdx(null);
  };

  return (
    <div className="bento-mosaic">
      <BentoTile className="span-6">
        <span className="tile-kicker">
          {editIdx !== null ? 'Edit Education' : 'Add Education'}
        </span>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Degree / Qualification *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label>Institution *</label>
              <input
                type="text"
                required
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label>Date Range</label>
              <input
                type="text"
                placeholder="2024 – Present"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Status</label>
              <input
                type="text"
                placeholder="In Progress / Completed"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Logo Path</label>
            <input
              type="text"
              value={form.logo}
              onChange={(e) => setForm({ ...form, logo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-copper" style={{ flex: 1 }}>
              {editIdx !== null ? 'Save Education' : 'Add Education'}
            </button>
            {editIdx !== null && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setEditIdx(null);
                  setForm(EMPTY_EDU);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </BentoTile>

      <BentoTile className="span-6">
        <span className="tile-kicker">Education Entries ({items.length})</span>
        <div className="admin-item-list">
          {items.map((item, idx) => (
            <div className="admin-list-row" key={`${item.title}-${idx}`}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{item.title}</strong>
                <span>
                  {item.institution} · {item.date}
                </span>
              </div>
              <div className="admin-row-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => {
                    setEditIdx(idx);
                    setForm({
                      ...item,
                      highlights: (item.highlights || []).join(', '),
                    });
                  }}
                >
                  <i className="fa-solid fa-pen" />
                </button>
                <button
                  type="button"
                  className="icon-btn btn-danger-icon"
                  onClick={() => onSave(items.filter((_, i) => i !== idx))}
                >
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </BentoTile>
    </div>
  );
}

/* ==========================================================================
   4. CERTIFICATIONS MANAGER
   ========================================================================== */

const EMPTY_CERT = {
  type: 'Certification',
  year: new Date().getFullYear().toString(),
  title: '',
  provider: '',
  description: '',
  tags: '',
  certUrl: '',
};

function CertificationsManager({ items, onSave }) {
  const [form, setForm] = useState(EMPTY_CERT);
  const [editIdx, setEditIdx] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.provider.trim()) return;
    const entry = {
      type: form.type.trim() || 'Certification',
      year: form.year.trim(),
      title: form.title.trim(),
      provider: form.provider.trim(),
      description: form.description.trim(),
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      certUrl: form.certUrl.trim() || null,
    };
    const next =
      editIdx !== null
        ? items.map((it, i) => (i === editIdx ? entry : it))
        : [entry, ...items];
    onSave(next);
    setForm(EMPTY_CERT);
    setEditIdx(null);
  };

  return (
    <div className="bento-mosaic">
      <BentoTile className="span-6">
        <span className="tile-kicker">
          {editIdx !== null ? 'Edit Certification' : 'Add Certification'}
        </span>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Certificate Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label>Provider *</label>
              <input
                type="text"
                required
                placeholder="Meta · Coursera"
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Year</label>
              <input
                type="text"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Verification URL</label>
            <input
              type="url"
              placeholder="https://coursera.org/verify/..."
              value={form.certUrl}
              onChange={(e) => setForm({ ...form, certUrl: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Tags (comma separated)</label>
            <input
              type="text"
              placeholder="React, JavaScript, UI"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-copper" style={{ flex: 1 }}>
              {editIdx !== null ? 'Save Certification' : 'Add Certification'}
            </button>
            {editIdx !== null && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setEditIdx(null);
                  setForm(EMPTY_CERT);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </BentoTile>

      <BentoTile className="span-6">
        <span className="tile-kicker">Certifications ({items.length})</span>
        <div className="admin-item-list">
          {items.map((item, idx) => (
            <div className="admin-list-row" key={`${item.title}-${idx}`}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{item.title}</strong>
                <span>
                  {item.provider} · {item.year}
                </span>
              </div>
              <div className="admin-row-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => {
                    setEditIdx(idx);
                    setForm({
                      ...item,
                      certUrl: item.certUrl || '',
                      tags: (item.tags || []).join(', '),
                    });
                  }}
                >
                  <i className="fa-solid fa-pen" />
                </button>
                <button
                  type="button"
                  className="icon-btn btn-danger-icon"
                  onClick={() => onSave(items.filter((_, i) => i !== idx))}
                >
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </BentoTile>
    </div>
  );
}

/* ==========================================================================
   5. LEADERSHIP & SOCIAL IMPACT MANAGER
   ========================================================================== */

const EMPTY_ROLE = {
  icon: 'fa-solid fa-users',
  date: new Date().getFullYear().toString(),
  title: '',
  role: '',
  org: '',
  description: '',
  tags: '',
};

function LeadershipManager({
  leadership,
  socialImpact,
  onSaveLeadership,
  onSaveImpact,
}) {
  const [subTab, setSubTab] = useState('leadership');
  const [form, setForm] = useState(EMPTY_ROLE);
  const [editIdx, setEditIdx] = useState(null);

  const items = subTab === 'leadership' ? leadership : socialImpact;
  const save = subTab === 'leadership' ? onSaveLeadership : onSaveImpact;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.org.trim()) return;
    const entry = {
      icon: form.icon || 'fa-solid fa-users',
      date: form.date.trim(),
      title: form.title.trim(),
      ...(subTab === 'impact' && form.role.trim() ? { role: form.role.trim() } : {}),
      org: form.org.trim(),
      description: form.description.trim(),
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    const next =
      editIdx !== null
        ? items.map((it, i) => (i === editIdx ? entry : it))
        : [entry, ...items];
    save(next);
    setForm(EMPTY_ROLE);
    setEditIdx(null);
  };

  return (
    <div className="bento-mosaic">
      <BentoTile className="span-12" style={{ padding: '12px 16px' }}>
        <div className="spotlight-tabs">
          <button
            type="button"
            className={`spotlight-tab${subTab === 'leadership' ? ' active' : ''}`}
            onClick={() => {
              setSubTab('leadership');
              setEditIdx(null);
              setForm(EMPTY_ROLE);
            }}
          >
            Leadership Roles ({leadership.length})
          </button>
          <button
            type="button"
            className={`spotlight-tab${subTab === 'impact' ? ' active' : ''}`}
            onClick={() => {
              setSubTab('impact');
              setEditIdx(null);
              setForm({ ...EMPTY_ROLE, icon: 'fa-solid fa-handshake-angle' });
            }}
          >
            Social Impact Events ({socialImpact.length})
          </button>
        </div>
      </BentoTile>

      <BentoTile className="span-6">
        <span className="tile-kicker">
          {editIdx !== null ? 'Edit Entry' : `Add ${subTab === 'leadership' ? 'Leadership Role' : 'Impact Event'}`}
        </span>
        <form onSubmit={handleSubmit}>
          <div className="form-row-2">
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                required
                placeholder={subTab === 'leadership' ? 'Committee Member' : "EUPHORIA '26"}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Date / Year</label>
              <input
                type="text"
                placeholder="2026 – Present"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>

          {subTab === 'impact' && (
            <div className="form-group">
              <label>Role / Event Type</label>
              <input
                type="text"
                placeholder="Committee Member · Musical Event"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              />
            </div>
          )}

          <div className="form-group">
            <label>Organization *</label>
            <input
              type="text"
              required
              placeholder="Faculty of Computing Student Community · SLIIT"
              value={form.org}
              onChange={(e) => setForm({ ...form, org: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Tags (comma separated)</label>
            <input
              type="text"
              placeholder="Leadership, Teamwork, Operations"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-copper" style={{ flex: 1 }}>
              {editIdx !== null ? 'Save Changes' : 'Add Entry'}
            </button>
            {editIdx !== null && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setEditIdx(null);
                  setForm(EMPTY_ROLE);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </BentoTile>

      <BentoTile className="span-6">
        <span className="tile-kicker">Entries ({items.length})</span>
        <div className="admin-item-list">
          {items.map((item, idx) => (
            <div className="admin-list-row" key={`${item.title}-${idx}`}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{item.title}</strong>
                <span>
                  {item.org} · {item.date}
                </span>
              </div>
              <div className="admin-row-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => {
                    setEditIdx(idx);
                    setForm({
                      ...EMPTY_ROLE,
                      ...item,
                      tags: (item.tags || []).join(', '),
                    });
                  }}
                >
                  <i className="fa-solid fa-pen" />
                </button>
                <button
                  type="button"
                  className="icon-btn btn-danger-icon"
                  onClick={() => save(items.filter((_, i) => i !== idx))}
                >
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </BentoTile>
    </div>
  );
}

/* ==========================================================================
   6. PROFILE & ADMIN SETTINGS
   ========================================================================== */

function ProfileManager({ profile, onSave, onChangePin }) {
  const [form, setForm] = useState({
    ...profile,
    secondaryRolesText: (profile.secondaryRoles || []).join(', '),
  });
  const [cvError, setCvError] = useState('');
  const [newPin, setNewPin] = useState('');

  const handleCvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCvError('');

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setCvError('Please upload a PDF file (.pdf).');
      e.target.value = '';
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setCvError('PDF must be under 4 MB to store in browser.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        cvUrl: String(reader.result),
        cvFileName: file.name,
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const currentCvLabel =
    form.cvFileName ||
    (form.cvUrl?.startsWith('data:')
      ? 'Uploaded CV.pdf'
      : form.cvUrl
        ? form.cvUrl.split('/').pop()
        : 'No CV uploaded');

  const handleSubmit = (e) => {
    e.preventDefault();
    const { secondaryRolesText, ...rest } = form;
    onSave({
      ...rest,
      secondaryRoles: secondaryRolesText
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
    });
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (newPin.trim().length < 4) return;
    onChangePin(newPin.trim());
    setNewPin('');
  };

  return (
    <div className="bento-mosaic">
      <BentoTile className="span-8">
        <span className="tile-kicker">Profile &amp; Contact Info</span>
        <form onSubmit={handleSubmit}>
          <div className="form-row-2">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Short Name</label>
              <input
                type="text"
                value={form.shortName}
                onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Primary Role</label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Availability Pill</label>
              <input
                type="text"
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Typing Roles (comma separated)</label>
            <input
              type="text"
              value={form.secondaryRolesText}
              onChange={(e) =>
                setForm({ ...form, secondaryRolesText: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Hero Tagline / Bio</label>
            <textarea
              rows="3"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>CV Document (PDF)</label>
            <label className="admin-upload-box admin-pdf-upload">
              <div className="admin-pdf-row">
                <span className="admin-pdf-icon">
                  <i className="fa-solid fa-file-pdf" />
                </span>
                <div className="admin-pdf-meta">
                  <strong>{currentCvLabel}</strong>
                  <span>Click to upload a new PDF (max 4 MB)</span>
                </div>
                <span className="btn btn-sm" style={{ pointerEvents: 'none' }}>
                  <i className="fa-solid fa-cloud-arrow-up" />
                  Upload PDF
                </span>
              </div>
              <input
                type="file"
                accept=".pdf,application/pdf"
                style={{ display: 'none' }}
                onChange={handleCvUpload}
              />
            </label>
            {cvError && (
              <div style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: 6 }}>
                {cvError}
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-copper">
            <i className="fa-solid fa-floppy-disk" />
            Save Profile
          </button>
        </form>
      </BentoTile>

      <BentoTile className="span-4">
        <span className="tile-kicker">Admin Security</span>
        <h3 className="tile-heading" style={{ fontSize: '1.1rem' }}>
          Change Admin PIN
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: 16 }}>
          Update the passcode used to unlock this Admin Studio on your browser.
        </p>
        <form onSubmit={handlePinSubmit}>
          <div className="form-group">
            <label>New PIN (min 4 chars)</label>
            <input
              type="password"
              placeholder="Enter new PIN..."
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-copper btn-sm" style={{ width: '100%' }}>
            Update PIN
          </button>
        </form>
      </BentoTile>
    </div>
  );
}

/* ==========================================================================
   7. CLIENT REVIEWS MANAGER
   ========================================================================== */

function ReviewsManager({
  adminPin,
  featuredProjects = {},
  hiddenRepos = [],
  projectOrder = [],
  shortName = 'Kavindu Rishan',
  onNotify,
}) {
  const API_BASE = import.meta.env.VITE_API_URL || '';
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [shareClientName, setShareClientName] = useState('');
  const [shareProjectKey, setShareProjectKey] = useState('');

  const clientProjects = useMemo(() => {
    const hiddenSet = new Set(hiddenRepos);
    const items = Object.entries(featuredProjects)
      .filter(([key]) => !hiddenSet.has(key))
      .map(([key, rawMeta]) => {
        const meta = resolveProjectMeta(key, rawMeta || {});
        return {
          key,
          name: key,
          title: meta.title || key.replace(/[-_]/g, ' '),
          clientProject: Boolean(meta.clientProject),
        };
      })
      .filter((p) => p.clientProject);

    return sortReposByOrder(items, projectOrder, featuredProjects);
  }, [featuredProjects, hiddenRepos, projectOrder]);

  const selectedShareProject = clientProjects.find((p) => p.key === shareProjectKey);
  const reviewLink = shareProjectKey
    ? `${window.location.origin}/review?project=${encodeURIComponent(shareProjectKey)}`
    : `${window.location.origin}/review`;

  const greeting = shareClientName.trim() ? `Hi ${shareClientName.trim()},` : 'Hi,';
  const projectPhrase = selectedShareProject
    ? `the ${selectedShareProject.title} project I built for you`
    : 'the project we worked on together';

  const autoShareMessage = `${greeting}\n\nI'm updating my developer portfolio and showcasing ${projectPhrase}. Would you mind taking 1 minute to share a quick review using the link below?\n\n${reviewLink}\n\nThank you so much!\n— ${shortName}`;

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(autoShareMessage)}`;

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/reviews?all=1`, {
        headers: { 'x-admin-pin': adminPin },
        cache: 'no-store',
      });
      const json = await res.json();
      if (json?.ok && Array.isArray(json.reviews)) {
        setReviews(json.reviews);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [API_BASE, adminPin]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewLink);
      setCopiedLink(true);
      onNotify('Review link copied!');
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      onNotify(reviewLink);
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(autoShareMessage);
      setCopiedMsg(true);
      onNotify('Message + link copied! Paste directly into WhatsApp or Email.');
      setTimeout(() => setCopiedMsg(false), 2200);
    } catch {
      onNotify('Could not copy message.');
    }
  };

  const handleToggleApprove = async (item) => {
    const nextApproved = !item.approved;
    setReviews((prev) =>
      prev.map((r) => (r._id === item._id ? { ...r, approved: nextApproved } : r))
    );
    try {
      const res = await fetch(`${API_BASE}/api/reviews`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': adminPin,
        },
        body: JSON.stringify({ id: item._id, approved: nextApproved }),
      });
      if (!res.ok) throw new Error('Update failed');
      onNotify(nextApproved ? 'Review approved & published!' : 'Review hidden from site.');
    } catch {
      loadReviews();
      onNotify('Could not update review status.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete review from "${item.clientName}"?`)) return;
    setReviews((prev) => prev.filter((r) => r._id !== item._id));
    try {
      const res = await fetch(`${API_BASE}/api/reviews`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': adminPin,
        },
        body: JSON.stringify({ id: item._id }),
      });
      if (!res.ok) throw new Error('Delete failed');
      onNotify('Review deleted.');
    } catch {
      loadReviews();
      onNotify('Could not delete review.');
    }
  };

  return (
    <div className="bento-mosaic">
      <BentoTile className="span-12">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
          <span className="tile-kicker" style={{ marginBottom: 0 }}>
            <i className="fa-solid fa-paper-plane" />
            Share Review Request With Client
          </span>
          <button type="button" className="btn btn-sm" onClick={loadReviews} disabled={loading}>
            <i className={`fa-solid fa-arrows-rotate${loading ? ' fa-spin' : ''}`} />
            Refresh Reviews
          </button>
        </div>

        <div className="form-row-2" style={{ marginBottom: 12 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Client Name (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Kasun"
              value={shareClientName}
              onChange={(e) => setShareClientName(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Select Client Project (Pre-selects on form)</label>
            <select
              value={shareProjectKey}
              onChange={(e) => setShareProjectKey(e.target.value)}
            >
              <option value="">Any Project (Client chooses)</option>
              {clientProjects.map((proj) => (
                <option key={proj.key} value={proj.key}>
                  {proj.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 14 }}>
          <label>Auto-Generated Message Preview</label>
          <textarea
            rows="5"
            readOnly
            value={autoShareMessage}
            style={{ minHeight: 115, fontFamily: 'var(--font-sans)', fontSize: '0.86rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
            style={{ background: '#25d366', borderColor: '#25d366', color: '#ffffff' }}
          >
            <i className="fa-brands fa-whatsapp" />
            Send via WhatsApp
          </a>
          <button type="button" className="btn btn-copper btn-sm" onClick={handleCopyMessage}>
            <i className={copiedMsg ? 'fa-solid fa-check' : 'fa-regular fa-copy'} />
            {copiedMsg ? 'Message Copied!' : 'Copy Message + Link'}
          </button>
          <button type="button" className="btn btn-sm" onClick={handleCopyLink}>
            <i className={copiedLink ? 'fa-solid fa-check' : 'fa-solid fa-link'} />
            {copiedLink ? 'Link Copied!' : 'Copy Link Only'}
          </button>
        </div>
      </BentoTile>

      <BentoTile className="span-12">
        <span className="tile-kicker">
          Submitted Client Reviews ({reviews.length})
        </span>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading reviews from MongoDB...</p>
        ) : reviews.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            No client reviews yet. Click <strong>Copy Review Link</strong> above and share it with your clients!
          </p>
        ) : (
          <div className="admin-item-list" style={{ maxHeight: 'none' }}>
            {reviews.map((item) => (
              <div className="admin-list-row" key={item._id} style={{ alignItems: 'flex-start', padding: 14 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <strong style={{ display: 'inline' }}>{item.clientName}</strong>
                    <span className={`review-status-badge ${item.approved ? 'approved' : 'pending'}`}>
                      {item.approved ? 'Approved · Live' : 'Pending Approval'}
                    </span>
                    <span style={{ color: '#f59e0b', fontSize: '0.78rem' }}>
                      {'★'.repeat(item.rating || 5)}
                    </span>
                  </div>
                  {(item.role || item.company || item.project) && (
                    <span style={{ display: 'block', marginBottom: 6 }}>
                      {[item.role, item.company, item.project].filter(Boolean).join(' · ')}
                    </span>
                  )}
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.6, margin: 0 }}>
                    &ldquo;{item.message}&rdquo;
                  </p>
                </div>

                <div className="admin-row-actions">
                  <button
                    type="button"
                    className={`btn btn-sm${item.approved ? '' : ' btn-copper'}`}
                    onClick={() => handleToggleApprove(item)}
                  >
                    <i className={item.approved ? 'fa-solid fa-eye-slash' : 'fa-solid fa-check'} />
                    {item.approved ? 'Hide' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Delete review"
                    onClick={() => handleDelete(item)}
                  >
                    <i className="fa-solid fa-trash" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </BentoTile>
    </div>
  );
}

export default AdminStudio;
