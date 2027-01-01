import { EDUCATION_DATA } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

function Education() {
  const [sectionRef, isVisible] = useScrollReveal();

  return (
    <section id="education" className="section">
      <div
        ref={sectionRef}
        className={`container reveal${isVisible ? ' is-visible' : ''}`}
      >
        <div className="education-layout">
          <div className="education-sticky">
            <span className="section-eyebrow">Academic Background</span>
            <h2 className="section-title">Education</h2>
            <p className="section-subtitle">
              My academic progression in software engineering, information technology, and secondary education.
            </p>
          </div>

          <div className="timeline">
            {EDUCATION_DATA.map((item) => (
              <div className="timeline-item" key={`${item.institution}-${item.date}`}>
                <span className="timeline-dot" aria-hidden="true" />
                <div className="timeline-card">
                  <div className="timeline-card-top">
                    <div className="edu-logo-box">
                      <img src={item.logo} alt={`${item.institution} logo`} loading="lazy" />
                    </div>
                    <div>
                      <div className="timeline-meta">
                        <span className="timeline-date">{item.date}</span>
                        <span className="timeline-status">{item.status}</span>
                      </div>
                      <h3>{item.title}</h3>
                      <p className="timeline-institution">
                        {item.institution} · {item.location}
                      </p>
                    </div>
                  </div>

                  <p className="timeline-desc">{item.description}</p>

                  {item.highlights?.length > 0 && (
                    <div className="project-tags" style={{ marginBottom: 0 }}>
                      {item.highlights.map((tag) => (
                        <span key={tag} className="tag-chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Education;
