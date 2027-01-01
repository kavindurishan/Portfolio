import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  PROFILE,
  FEATURED_PROJECT_META,
  FALLBACK_REPOS,
} from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

const GITHUB_API_URL = `https://api.github.com/users/${PROFILE.githubUsername}/repos?sort=updated&per_page=100`;
const CACHE_KEY = 'krm_github_projects_v3';
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

function getCachedProjects() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp < CACHE_TTL && Array.isArray(data)) {
      return data;
    }
    localStorage.removeItem(CACHE_KEY);
    return null;
  } catch {
    return null;
  }
}

function setCachedProjects(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {
    // ignore storage errors
  }
}

function ProjectCard({ project }) {
  const meta = FEATURED_PROJECT_META[project.name] || {};
  const title = meta.title || project.name.replace(/[-_]/g, ' ');
  const description =
    meta.description ||
    project.description ||
    'Software engineering project built with clean code and modern development practices.';
  const tags =
    meta.tags ||
    (project.language ? [project.language] : ['Software']);
  const repoUrl = project.html_url || `${PROFILE.socials.github}/${project.name}`;
  const liveUrl = project.homepage && project.homepage.startsWith('http') ? project.homepage : null;

  const ogImage = `https://opengraph.githubassets.com/1/${project.owner?.login || PROFILE.githubUsername}/${project.name}`;
  const [imgSrc, setImgSrc] = useState(meta.image || ogImage);

  const updatedDate = project.updated_at
    ? new Date(project.updated_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
      })
    : '';

  return (
    <article className="project-card">
      <div className="project-media">
        <img
          src={imgSrc}
          alt={title}
          loading="lazy"
          onError={() => {
            if (imgSrc !== ogImage) {
              setImgSrc(ogImage);
            } else {
              setImgSrc('/images/projects/portfolio_hero.png');
            }
          }}
        />
        {(meta.featured || meta.category) && (
          <span className="project-badge-top">
            {meta.category || 'Featured'}
          </span>
        )}
      </div>

      <div className="project-body">
        <div className="project-title-row">
          <h3 className="project-title">
            <a href={repoUrl} target="_blank" rel="noopener noreferrer">
              {title}
            </a>
          </h3>
          <div className="project-links">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-icon-link"
              aria-label={`View ${title} source on GitHub`}
              title="View Source on GitHub"
            >
              <i className="fa-brands fa-github" />
            </a>
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-icon-link"
                aria-label={`Open ${title} live demo`}
                title="Live Demo"
              >
                <i className="fa-solid fa-arrow-up-right-from-square" />
              </a>
            )}
          </div>
        </div>

        <p className="project-description">{description}</p>

        <div className="project-tags">
          {tags.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
            </span>
          ))}
        </div>

        <div className="project-footer">
          <span>
            <i className="fa-regular fa-clock" style={{ marginRight: 6 }} />
            Updated {updatedDate}
          </span>
          <div className="project-stats">
            {typeof project.stargazers_count === 'number' && project.stargazers_count > 0 && (
              <span>
                <i className="fa-regular fa-star" style={{ marginRight: 4 }} />
                {project.stargazers_count}
              </span>
            )}
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent-primary)', fontWeight: 600 }}
            >
              Inspect &rarr;
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

function Projects() {
  const [sectionRef, isVisible] = useScrollReveal();
  const [repos, setRepos] = useState([]);
  const [activeFilter, setActiveFilter] = useState('featured');
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);

  const loadProjects = useCallback(async (bypassCache = false) => {
    setLoading(true);
    setIsFallback(false);

    try {
      if (!bypassCache) {
        const cached = getCachedProjects();
        if (cached) {
          setRepos(cached);
          setLoading(false);
          return;
        }
      }

      const res = await fetch(GITHUB_API_URL);
      if (!res.ok) throw new Error(`GitHub API ${res.status}`);

      const rawRepos = await res.json();
      const cleaned = rawRepos
        .filter((repo) => !repo.fork && repo.name.toLowerCase() !== PROFILE.githubUsername.toLowerCase())
        .sort((a, b) => {
          const aFeat = FEATURED_PROJECT_META[a.name]?.featured ? 1 : 0;
          const bFeat = FEATURED_PROJECT_META[b.name]?.featured ? 1 : 0;
          if (aFeat !== bFeat) return bFeat - aFeat;
          return new Date(b.updated_at) - new Date(a.updated_at);
        });

      const finalRepos = cleaned.length > 0 ? cleaned : FALLBACK_REPOS;
      setCachedProjects(finalRepos);
      setRepos(finalRepos);
    } catch {
      setRepos(FALLBACK_REPOS);
      setIsFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects(false);
  }, [loadProjects]);

  const languages = useMemo(() => {
    const langs = new Set();
    repos.forEach((r) => {
      if (r.language) langs.add(r.language);
    });
    return Array.from(langs).sort();
  }, [repos]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return repos;
    if (activeFilter === 'featured') {
      const featured = repos.filter((r) => FEATURED_PROJECT_META[r.name]?.featured);
      return featured.length > 0 ? featured : repos.slice(0, 4);
    }
    return repos.filter((r) => r.language === activeFilter);
  }, [repos, activeFilter]);

  return (
    <section id="projects" className="section section-subtle">
      <div
        ref={sectionRef}
        className={`container reveal${isVisible ? ' is-visible' : ''}`}
      >
        <div className="section-header">
          <span className="section-eyebrow">Selected Work</span>
          <h2 className="section-title">Featured Projects &amp; GitHub Repos</h2>
          <p className="section-subtitle">
            Academic, full-stack, and personal software projects synced live with my GitHub profile.
          </p>
        </div>

        <div className="projects-toolbar">
          <div className="filter-pills" role="tablist" aria-label="Filter projects">
            <button
              type="button"
              className={`filter-pill${activeFilter === 'featured' ? ' active' : ''}`}
              onClick={() => setActiveFilter('featured')}
            >
              Featured
            </button>
            <button
              type="button"
              className={`filter-pill${activeFilter === 'all' ? ' active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All ({repos.length})
            </button>
            {languages.map((lang) => (
              <button
                key={lang}
                type="button"
                className={`filter-pill${activeFilter === lang ? ' active' : ''}`}
                onClick={() => setActiveFilter(lang)}
              >
                {lang}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => loadProjects(true)}
              disabled={loading}
              title="Sync latest repositories from GitHub"
            >
              <i className={`fa-solid fa-arrows-rotate${loading ? ' fa-spin' : ''}`} />
              Sync GitHub
            </button>
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <i className="fa-brands fa-github" />
              All on GitHub
            </a>
          </div>
        </div>

        {loading ? (
          <div className="projects-status-box">
            <i className="fa-solid fa-spinner fa-spin" />
            <p>Syncing repositories from GitHub...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="projects-status-box">
            <i className="fa-regular fa-folder-open" />
            <p>No projects match this filter yet.</p>
          </div>
        ) : (
          <div className="projects-grid">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id || project.name} project={project} />
            ))}
          </div>
        )}

        {isFallback && !loading && (
          <p
            style={{
              marginTop: 18,
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              textAlign: 'center',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Showing curated featured repositories (GitHub API rate limit or offline fallback).
          </p>
        )}
      </div>
    </section>
  );
}

export default Projects;
