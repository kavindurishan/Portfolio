import { useState } from 'react';
import BentoTile from './BentoTile';
import { usePortfolio } from '../context/PortfolioContext';

function JourneyStudio() {
  const { data } = usePortfolio();
  const {
    profile,
    education,
    certifications,
    skillCategories,
    leadership,
    socialImpact,
  } = data;

  const [leadershipTab, setLeadershipTab] = useState('leadership');
  const activeCommunityList =
    leadershipTab === 'leadership' ? leadership : socialImpact;

  return (
    <div className="studio-view">
      <div className="bento-mosaic">
        {/* ABOUT + PORTRAIT */}
        <BentoTile className="span-4 tile-portrait" style={{ minHeight: 340 }}>
          <div className="portrait-frame">
            <img src="/images/propic.png" alt={profile.name} />
            <div className="portrait-overlay-caption">
              <div>
                <strong>{profile.name}</strong>
                <span>{profile.role}</span>
              </div>
            </div>
          </div>
        </BentoTile>

        <BentoTile className="span-8">
          <span className="tile-kicker">
            <i className="fa-solid fa-user" />
            Background &amp; Philosophy
          </span>
          <h1 className="view-title" style={{ marginBottom: 14 }}>
            Engineering with clarity, ownership &amp; teamwork.
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.75 }}>
            I&apos;m <strong style={{ color: 'var(--text-primary)' }}>{profile.name}</strong>, an
            energetic and goal-driven Software Engineering undergraduate at{' '}
            <strong style={{ color: 'var(--text-primary)' }}>SLIIT</strong> with a strong logical
            mindset and a practical, detail-oriented approach to building software that solves
            real-world problems.
          </p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.75 }}>
            I enjoy taking products from initial concept to live deployment — delivering modern{' '}
            <strong style={{ color: 'var(--text-primary)' }}>client-based web platforms</strong>{' '}
            (from corporate portals to e-commerce brand experiences) alongside full-stack web and
            mobile applications built with{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              React, TypeScript, Java, Spring Boot, Node.js, and React Native
            </strong>
            .
          </p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 18, lineHeight: 1.75 }}>
            Beyond writing clean, maintainable code, I actively bridge technical work with
            people-first leadership — serving as a{' '}
            <strong style={{ color: 'var(--text-primary)' }}>Batch Representative</strong> and{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              Faculty of Computing Student Community (FCSC) Committee Member
            </strong>{' '}
            at SLIIT, building on years of student leadership from Isipathana College.
          </p>

          <div className="philosophy-pillars">
            <div className="philosophy-pillar">
              <i className="fa-solid fa-code" />
              <div>
                <strong>Full-Stack &amp; Client Delivery</strong>
                <span>Production web platforms, REST APIs, and cross-platform apps.</span>
              </div>
            </div>
            <div className="philosophy-pillar">
              <i className="fa-solid fa-layer-group" />
              <div>
                <strong>Clean Architecture &amp; UX</strong>
                <span>Structured codebases paired with fast, intuitive interfaces.</span>
              </div>
            </div>
            <div className="philosophy-pillar">
              <i className="fa-solid fa-users-gear" />
              <div>
                <strong>Ownership &amp; Leadership</strong>
                <span>Driving university-scale events, teams, and community impact.</span>
              </div>
            </div>
          </div>

          <a
            href={profile.cvUrl}
            download={profile.cvFileName || 'Kavindu_Rishan_Modarage_CV.pdf'}
            className="btn btn-copper btn-sm"
          >
            <i className="fa-solid fa-file-arrow-down" />
            Download Full CV (PDF)
          </a>
        </BentoTile>

        {/* EDUCATION BENTO */}
        <BentoTile className="span-7">
          <span className="tile-kicker">
            <i className="fa-solid fa-graduation-cap" />
            Academic Timeline
          </span>
          <h2 className="tile-heading" style={{ marginBottom: 18 }}>
            Education
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {education.map((edu, idx) => (
              <div className="edu-item-card" key={`${edu.institution}-${idx}`}>
                <div className="edu-logo-pill">
                  <img src={edu.logo || '/images/SLIIT.png'} alt={edu.institution} loading="lazy" />
                </div>
                <div>
                  <span className="snapshot-date">{edu.date} · {edu.status}</span>
                  <h4>{edu.title}</h4>
                  <div className="edu-inst">
                    {edu.institution}{edu.location ? ` · ${edu.location}` : ''}
                  </div>
                  <p className="edu-desc">{edu.description}</p>
                </div>
              </div>
            ))}
          </div>
        </BentoTile>

        {/* FULL SKILLS MATRIX */}
        <BentoTile className="span-5">
          <span className="tile-kicker">
            <i className="fa-solid fa-sliders" />
            Capabilities
          </span>
          <h2 className="tile-heading" style={{ marginBottom: 18 }}>
            Technical &amp; Soft Skills
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {skillCategories.map((cat) => (
              <div key={cat.title}>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.76rem',
                    color: 'var(--accent-copper)',
                    marginBottom: 8,
                    fontWeight: 600,
                  }}
                >
                  <i className={cat.icon} style={{ marginRight: 7 }} />
                  {cat.title}
                </div>
                <div className="chip-wrap">
                  {cat.skills.map((skill) => (
                    <span key={skill.name} className="chip chip-muted">
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </BentoTile>

        {/* CERTIFICATIONS */}
        <BentoTile className="span-12">
          <span className="tile-kicker">
            <i className="fa-solid fa-certificate" />
            Verified Credentials
          </span>
          <h2 className="tile-heading" style={{ marginBottom: 18 }}>
            Certifications &amp; Courses
          </h2>

          <div className="cert-mini-grid">
            {certifications.map((cert, idx) => (
              <div className="cert-mini-card" key={`${cert.title}-${idx}`}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="snapshot-date">{cert.type}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {cert.year}
                  </span>
                </div>
                <h4>{cert.title}</h4>
                <div style={{ fontSize: '0.82rem', color: 'var(--accent-copper)', marginBottom: 8 }}>
                  {cert.provider}
                </div>
                <p>{cert.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div className="chip-wrap">
                    {(cert.tags || []).map((t) => (
                      <span key={t} className="chip chip-muted" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                        {t}
                      </span>
                    ))}
                  </div>
                  {cert.certUrl && (
                    <a
                      href={cert.certUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cert-verify-btn"
                    >
                      <i className="fa-solid fa-circle-check" style={{ fontSize: '0.76rem' }} />
                      Verify
                      <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '0.66rem' }} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </BentoTile>

        {/* LEADERSHIP & SOCIAL IMPACT */}
        <BentoTile className="span-12">
          <div className="spotlight-header" style={{ marginBottom: 20 }}>
            <div>
              <span className="tile-kicker" style={{ marginBottom: 6 }}>
                <i className="fa-solid fa-users" />
                Community &amp; Impact
              </span>
              <h2 className="tile-heading" style={{ marginBottom: 0 }}>
                Leadership &amp; Social Initiatives
              </h2>
            </div>

            <div className="spotlight-tabs">
              <button
                type="button"
                className={`spotlight-tab${leadershipTab === 'leadership' ? ' active' : ''}`}
                onClick={() => setLeadershipTab('leadership')}
              >
                Leadership ({leadership.length})
              </button>
              <button
                type="button"
                className={`spotlight-tab${leadershipTab === 'impact' ? ' active' : ''}`}
                onClick={() => setLeadershipTab('impact')}
              >
                Social Impact ({socialImpact.length})
              </button>
            </div>
          </div>

          <div className="leadership-bento-grid">
            {activeCommunityList.map((item, idx) => (
              <div className="leadership-mini-card" key={`${item.title}-${idx}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <i className={item.icon || 'fa-solid fa-star'} style={{ color: 'var(--accent-copper)' }} />
                  <span className="snapshot-date">{item.date}</span>
                </div>
                <h4>{item.title}</h4>
                <div className="org">{item.role ? `${item.role} · ` : ''}{item.org}</div>
                <p>{item.description}</p>
                <div className="chip-wrap">
                  {(item.tags || []).map((t) => (
                    <span key={t} className="chip chip-muted" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </BentoTile>
      </div>
    </div>
  );
}

export default JourneyStudio;
