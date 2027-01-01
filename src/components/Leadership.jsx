import { useState } from 'react';
import { LEADERSHIP_DATA, SOCIAL_IMPACT_DATA } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

function Leadership() {
  const [sectionRef, isVisible] = useScrollReveal();
  const [activeTab, setActiveTab] = useState('leadership');

  const items = activeTab === 'leadership' ? LEADERSHIP_DATA : SOCIAL_IMPACT_DATA;

  return (
    <section id="leadership" className="section">
      <div
        ref={sectionRef}
        className={`container reveal${isVisible ? ' is-visible' : ''}`}
      >
        <div className="leadership-header-bar">
          <div className="section-header">
            <span className="section-eyebrow">Community &amp; Ownership</span>
            <h2 className="section-title">Leadership &amp; Social Impact</h2>
            <p className="section-subtitle">
              Student governance, society leadership, and university-wide community initiatives.
            </p>
          </div>

          <div className="tab-switcher" role="tablist" aria-label="Leadership categories">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'leadership'}
              className={`tab-btn${activeTab === 'leadership' ? ' active' : ''}`}
              onClick={() => setActiveTab('leadership')}
            >
              <i className="fa-solid fa-users" />
              Leadership ({LEADERSHIP_DATA.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'impact'}
              className={`tab-btn${activeTab === 'impact' ? ' active' : ''}`}
              onClick={() => setActiveTab('impact')}
            >
              <i className="fa-solid fa-handshake-angle" />
              Social Impact ({SOCIAL_IMPACT_DATA.length})
            </button>
          </div>
        </div>

        <div className="leadership-grid">
          {items.map((item, idx) => (
            <article className="leadership-card" key={`${item.title}-${idx}`}>
              <div className="leadership-card-head">
                <div className="leadership-icon-box">
                  <i className={item.icon} />
                </div>
                <span className="leadership-date">{item.date}</span>
              </div>

              <h3>{item.title}</h3>
              {item.role && <p className="leadership-role-sub">{item.role}</p>}
              <p className="leadership-org">{item.org}</p>
              <p className="leadership-desc">{item.description}</p>

              <div className="project-tags" style={{ marginBottom: 0 }}>
                {item.tags.map((tag) => (
                  <span key={tag} className="tag-chip">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Leadership;
