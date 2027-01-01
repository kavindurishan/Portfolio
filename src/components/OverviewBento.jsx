import { useState, useEffect, useMemo } from 'react';
import BentoTile from './BentoTile';
import { useTypingEffect } from '../hooks/useTypingEffect';
import { usePortfolio } from '../context/PortfolioContext';
import { resolveProjectMeta } from '../data/portfolioData';

const CACHE_KEY = 'krm_github_projects_v3';
const CACHE_TTL = 60 * 60 * 1000;

const LANG_COLORS = {
  Java: '#f97316',
  JavaScript: '#eab308',
  TypeScript: '#3b82f6',
  Python: '#0ea5e9',
  HTML: '#ef4444',
  CSS: '#8b5cf6',
  C: '#64748b',
  'C++': '#ec4899',
  PHP: '#6366f1',
};

function OverviewBento({ onNavigate }) {
  const { data } = usePortfolio();
  const {
    profile,
    featuredProjects,
    fallbackRepos,
    hiddenRepos = [],
    skillCategories,
    leadership,
    education,
  } = data;

  const [githubRepos, setGithubRepos] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedSkillGroup, setSelectedSkillGroup] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadLatest() {
      try {
        const cachedRaw = localStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const { data: cached, timestamp } = JSON.parse(cachedRaw);
          if (Date.now() - timestamp < CACHE_TTL && Array.isArray(cached)) {
            if (active) setGithubRepos(cached);
            return;
          }
        }
        const res = await fetch(
          `https://api.github.com/users/${profile.githubUsername}/repos?sort=updated&per_page=30`
        );
        if (!res.ok) throw new Error('GitHub API');
        const raw = await res.json();
        const cleaned = raw.filter(
          (r) => !r.fork && r.name.toLowerCase() !== profile.githubUsername.toLowerCase()
        );
        if (active) setGithubRepos(cleaned.length > 0 ? cleaned : fallbackRepos);
      } catch {
        if (active) setGithubRepos(fallbackRepos);
      }
    }
    loadLatest();
    return () => {
      active = false;
    };
  }, [profile.githubUsername, fallbackRepos]);

  const latestThree = useMemo(() => {
    const existingNames = new Set(githubRepos.map((r) => r.name));
    const customOnly = Object.entries(featuredProjects)
      .filter(([key]) => !existingNames.has(key))
      .map(([key, meta]) => ({
        id: `custom-${key}`,
        name: key,
        html_url: meta.repoUrl || `${profile.socials.github}/${key}`,
        language: meta.tags?.[0] || 'Project',
        updated_at: meta.createdAt
          ? new Date(meta.createdAt).toISOString()
          : `${meta.year || new Date().getFullYear()}-12-31T00:00:00Z`,
        owner: { login: profile.githubUsername },
      }));

    const getTs = (repo) => {
      const meta = featuredProjects[repo.name];
      if (meta?.createdAt) return meta.createdAt;
      if (repo.pushed_at) return new Date(repo.pushed_at).getTime();
      if (repo.updated_at) return new Date(repo.updated_at).getTime();
      if (meta?.year) return new Date(`${meta.year}-01-01`).getTime();
      return 0;
    };

    const hiddenSet = new Set(hiddenRepos);
    return [...customOnly, ...githubRepos]
      .filter((r) => !hiddenSet.has(r.name))
      .sort((a, b) => getTs(b) - getTs(a))
      .slice(0, 3)
      .map((repo) => {
        const meta = resolveProjectMeta(repo.name, featuredProjects[repo.name] || {});
        const ogImage = `https://opengraph.githubassets.com/1/${repo.owner?.login || profile.githubUsername}/${repo.name}`;
        const fullTitle = meta.title || repo.name.replace(/[-_]/g, ' ');
        const updated = repo.updated_at
          ? new Date(repo.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
          : meta.year || '';
        return {
          key: repo.id || repo.name,
          shortLabel: fullTitle.split('—')[0].trim().split(' ').slice(0, 2).join(' '),
          title: fullTitle,
          category: meta.category || repo.language || 'Project',
          year: updated || meta.year || '',
          description:
            meta.description ||
            repo.description ||
            'Software engineering project built with clean structure and modern tooling.',
          tags: meta.tags || (repo.language ? [repo.language] : ['Software']),
          image: meta.image || ogImage,
          ogImage,
          url: Object.prototype.hasOwnProperty.call(meta, 'repoUrl')
            ? meta.repoUrl && meta.repoUrl.trim()
              ? meta.repoUrl.trim()
              : null
            : repo.html_url || null,
          liveUrl: meta.liveUrl && meta.liveUrl.trim() ? meta.liveUrl.trim() : null,
          clientProject: Boolean(meta.clientProject),
        };
      });
  }, [githubRepos, featuredProjects, hiddenRepos, profile]);

  const activeSpotlight = latestThree[selectedIndex] || latestThree[0] || null;

  const githubStats = useMemo(() => {
    const repoList = githubRepos.length > 0 ? githubRepos : fallbackRepos;
    const langCounts = {};
    let totalWithLang = 0;
    let totalStars = 0;
    let latestPush = null;

    repoList.forEach((r) => {
      if (r.language) {
        langCounts[r.language] = (langCounts[r.language] || 0) + 1;
        totalWithLang += 1;
      }
      if (typeof r.stargazers_count === 'number') {
        totalStars += r.stargazers_count;
      }
      const d = r.pushed_at || r.updated_at;
      if (d && (!latestPush || new Date(d) > new Date(latestPush))) {
        latestPush = d;
      }
    });

    const topLanguages = Object.entries(langCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => ({
        name,
        percent: totalWithLang > 0 ? Math.round((count / totalWithLang) * 100) : 0,
        color: LANG_COLORS[name] || '#0284c7',
      }));

    const latestLabel = latestPush
      ? new Date(latestPush).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : 'Active';

    return {
      repoCount: repoList.length,
      langCount: Object.keys(langCounts).length,
      totalStars,
      latestLabel,
      topLanguages,
    };
  }, [githubRepos, fallbackRepos]);

  const safeSkillIndex =
    selectedSkillGroup < skillCategories.length ? selectedSkillGroup : 0;

  const roleList = useMemo(
    () => [profile.role, ...(profile.secondaryRoles || [])].filter(Boolean),
    [profile.role, profile.secondaryRoles]
  );
  const roleText = useTypingEffect(roleList, {
    typingSpeed: 65,
    deletingSpeed: 36,
    pauseDuration: 2100,
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = profile.socials.email;
    }
  };

  const nameParts = profile.name.trim().split(' ');
  const lastName = nameParts.length > 1 ? nameParts.pop() : '';
  const firstNames = nameParts.join(' ');

  return (
    <div className="studio-view">
      <div className="bento-mosaic">
        {/* 1. IDENTITY HERO TILE */}
        <BentoTile className="span-7 tile-hero">
          <div>
            <span className="tile-kicker">
              <i className="fa-solid fa-terminal" />
              Developer Studio
            </span>

            <h1 className="hero-display-title">
              {firstNames}{' '}
              {lastName && <span className="copper-gradient">{lastName}</span>}
            </h1>

            <div className="hero-role-line">
              <span className="prompt-arrow">&gt;_</span>
              <span>{roleText}</span>
              <span className="cursor-blink" aria-hidden="true" />
            </div>

            <p className="hero-bio-short">{profile.tagline}</p>
          </div>

          <div className="hero-actions-row">
            <button
              type="button"
              className="btn btn-copper"
              onClick={() => onNavigate('work')}
            >
              <i className="fa-solid fa-arrow-up-right-from-square" />
              Explore Work
            </button>

            <a
              href={profile.cvUrl}
              download={profile.cvFileName || 'Kavindu_Rishan_Modarage_CV.pdf'}
              className="btn"
            >
              <i className="fa-solid fa-file-arrow-down" />
              Download CV
            </a>

            <button
              type="button"
              className="btn"
              onClick={handleCopyEmail}
              title="Copy email address"
            >
              <i className={copiedEmail ? 'fa-solid fa-check' : 'fa-regular fa-copy'} />
              {copiedEmail ? 'Email Copied!' : 'Copy Email'}
            </button>
          </div>
        </BentoTile>

        {/* 2. EXECUTIVE PORTRAIT TILE */}
        <BentoTile className="span-5 tile-portrait">
          <div className="portrait-frame">
            <img src="/images/propic2.png" alt={profile.name} />
            <div className="portrait-overlay-caption">
              <div>
                <strong>{profile.shortName}</strong>
                <span>
                  {profile.location.split(',').slice(-2).join(',').trim()} · SLIIT
                </span>
              </div>
              <span className="portrait-badge">BSc SE</span>
            </div>
          </div>
        </BentoTile>

        {/* 3. INTERACTIVE PROJECT SPOTLIGHT TILE (LATEST 3 PROJECTS) */}
        {activeSpotlight && (
          <BentoTile className="span-8">
            <div className="spotlight-header">
              <span className="tile-kicker" style={{ marginBottom: 0 }}>
                <i className="fa-solid fa-sparkles" />
                Interactive Project Spotlight
              </span>

              <div className="spotlight-tabs" role="tablist" aria-label="Switch latest project">
                {latestThree.map((proj, idx) => (
                  <button
                    key={proj.key}
                    type="button"
                    role="tab"
                    aria-selected={selectedIndex === idx}
                    className={`spotlight-tab${selectedIndex === idx ? ' active' : ''}`}
                    onClick={() => setSelectedIndex(idx)}
                  >
                    {proj.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="spotlight-body">
              <div className="spotlight-preview">
                <img
                  key={activeSpotlight.key}
                  src={activeSpotlight.image}
                  alt={activeSpotlight.title}
                  onError={(e) => {
                    if (e.currentTarget.src !== activeSpotlight.ogImage) {
                      e.currentTarget.src = activeSpotlight.ogImage;
                    } else {
                      e.currentTarget.src = '/images/projects/portfolio_hero.png';
                    }
                  }}
                />
                {activeSpotlight.clientProject && (
                  <span className="project-bento-badge">
                    <i className="fa-solid fa-briefcase" style={{ fontSize: '0.66rem' }} />
                    Client Project
                  </span>
                )}
              </div>

              <div className="spotlight-info">
                <div className="spotlight-cat">
                  {activeSpotlight.category}
                  {activeSpotlight.year ? ` · ${activeSpotlight.year}` : ''}
                </div>
                <h3>{activeSpotlight.title}</h3>
                <p>{activeSpotlight.description}</p>

                <div className="chip-wrap" style={{ marginBottom: 18, flexWrap: 'nowrap', overflow: 'hidden' }}>
                  {activeSpotlight.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="chip chip-muted" style={{ whiteSpace: 'nowrap' }}>
                      {tag}
                    </span>
                  ))}
                  {activeSpotlight.tags.length > 3 && (
                    <span className="chip chip-muted" style={{ whiteSpace: 'nowrap' }}>
                      +{activeSpotlight.tags.length - 3}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {activeSpotlight.liveUrl && (
                    <a
                      href={activeSpotlight.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-copper btn-sm"
                    >
                      <i className="fa-solid fa-arrow-up-right-from-square" />
                      Live Demo
                    </a>
                  )}
                  <button
                    type="button"
                    className={activeSpotlight.liveUrl ? 'btn btn-sm' : 'btn btn-copper btn-sm'}
                    onClick={() => onNavigate('work')}
                  >
                    All Projects &rarr;
                  </button>
                </div>
              </div>
            </div>
          </BentoTile>
        )}

        {/* 4. LIVE GITHUB STATS & TOP LANGUAGES TILE */}
        <BentoTile className="span-4">
          <div className="telemetry-stack">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span className="tile-kicker" style={{ marginBottom: 0 }}>
                  <i className="fa-brands fa-github" />
                  GitHub Pulse
                </span>
                <a
                  href={profile.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gh-handle-pill"
                >
                  @{profile.githubUsername}
                </a>
              </div>

              <div className="gh-stats-row">
                <div className="mini-metric">
                  <strong>{githubStats.repoCount}</strong>
                  <span>Repositories</span>
                </div>
                <div className="mini-metric">
                  <strong>{githubStats.langCount}</strong>
                  <span>Languages</span>
                </div>
                <div className="mini-metric">
                  <strong style={{ fontSize: '1.02rem' }}>{githubStats.latestLabel}</strong>
                  <span>Last Push</span>
                </div>
              </div>
            </div>

            <div>
              <div className="gh-lang-header">
                <span>Top Languages</span>
                <span>Live from GitHub</span>
              </div>

              <div className="gh-lang-bar" aria-label="Top programming languages">
                {githubStats.topLanguages.map((lang) => (
                  <span
                    key={lang.name}
                    style={{ width: `${Math.max(lang.percent, 8)}%`, background: lang.color }}
                    title={`${lang.name}: ${lang.percent}%`}
                  />
                ))}
              </div>

              <div className="gh-lang-legend">
                {githubStats.topLanguages.map((lang) => (
                  <span key={lang.name} className="gh-lang-item">
                    <span className="gh-lang-dot" style={{ background: lang.color }} />
                    {lang.name}
                    <b>{lang.percent}%</b>
                  </span>
                ))}
              </div>
            </div>

            <div className="social-grid-4">
              <a
                href={profile.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="social-tile-btn"
              >
                <i className="fa-brands fa-github" />
                <span>GitHub</span>
              </a>
              <a
                href={profile.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="social-tile-btn"
              >
                <i className="fa-brands fa-linkedin-in" />
                <span>LinkedIn</span>
              </a>
              <a
                href={profile.socials.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="social-tile-btn"
              >
                <i className="fa-brands fa-whatsapp" />
                <span>Chat</span>
              </a>
              <button
                type="button"
                className="social-tile-btn"
                onClick={() => onNavigate('contact')}
              >
                <i className="fa-solid fa-envelope" />
                <span>Email</span>
              </button>
            </div>
          </div>
        </BentoTile>

        {/* 5. INTERACTIVE TECH STACK TILE */}
        {skillCategories.length > 0 && (
          <BentoTile className="span-6">
            <div className="spotlight-header">
              <span className="tile-kicker" style={{ marginBottom: 0 }}>
                <i className="fa-solid fa-layer-group" />
                Tech &amp; Skills Matrix
              </span>
            </div>

            <div className="spotlight-tabs" style={{ marginBottom: 18 }}>
              {skillCategories.map((cat, idx) => (
                <button
                  key={cat.title}
                  type="button"
                  className={`spotlight-tab${safeSkillIndex === idx ? ' active' : ''}`}
                  onClick={() => setSelectedSkillGroup(idx)}
                >
                  {cat.title.split(' ')[0]}
                </button>
              ))}
            </div>

            <h3 className="tile-heading" style={{ fontSize: '1.12rem', marginBottom: 12 }}>
              {skillCategories[safeSkillIndex].title}
            </h3>

            <div className="chip-wrap" style={{ marginBottom: 18 }}>
              {skillCategories[safeSkillIndex].skills.map((skill) => (
                <span key={skill.name} className="chip">
                  {skill.name}
                </span>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onNavigate('journey')}
            >
              View Full Skills &amp; Credentials &rarr;
            </button>
          </BentoTile>
        )}

        {/* 6. JOURNEY & LEADERSHIP SNAPSHOT TILE */}
        <BentoTile className="span-6">
          <div className="spotlight-header">
            <span className="tile-kicker" style={{ marginBottom: 0 }}>
              <i className="fa-solid fa-award" />
              Academic &amp; Leadership Snapshot
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onNavigate('journey')}
            >
              Full Journey &rarr;
            </button>
          </div>

          <div className="snapshot-list">
            {education[0] && (
              <div className="snapshot-row">
                <div>
                  <strong>{education[0].title}</strong>
                  <span>{education[0].institution}</span>
                </div>
                <span className="snapshot-date">{education[0].date}</span>
              </div>
            )}

            {leadership.slice(0, 2).map((role, idx) => (
              <div className="snapshot-row" key={`${role.title}-${idx}`}>
                <div>
                  <strong>{role.title}</strong>
                  <span>{role.org}</span>
                </div>
                <span className="snapshot-date">{role.date}</span>
              </div>
            ))}
          </div>
        </BentoTile>
      </div>
    </div>
  );
}

export default OverviewBento;
