import { CERTIFICATIONS_DATA } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

function Certifications() {
  const [sectionRef, isVisible] = useScrollReveal();

  return (
    <section id="certifications" className="section section-subtle">
      <div
        ref={sectionRef}
        className={`container reveal${isVisible ? ' is-visible' : ''}`}
      >
        <div className="section-header">
          <span className="section-eyebrow">Credentials</span>
          <h2 className="section-title">Certifications &amp; Courses</h2>
          <p className="section-subtitle">
            Verified technical certifications and foundational courses supporting my software engineering toolkit.
          </p>
        </div>

        <div className="certs-grid">
          {CERTIFICATIONS_DATA.map((cert, idx) => (
            <article className="cert-card" key={`${cert.title}-${idx}`}>
              <div className="cert-top-row">
                <span className="cert-type-badge">{cert.type}</span>
                <span className="cert-year">{cert.year}</span>
              </div>

              <h3>{cert.title}</h3>
              <p className="cert-provider">{cert.provider}</p>
              <p className="cert-desc">{cert.description}</p>

              <div className="cert-footer">
                <div className="project-tags" style={{ marginBottom: 0 }}>
                  {cert.tags.map((tag) => (
                    <span key={tag} className="tag-chip">
                      {tag}
                    </span>
                  ))}
                </div>

                {cert.certUrl && (
                  <a
                    href={cert.certUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-verify-link"
                  >
                    Verify
                    <i className="fa-solid fa-arrow-up-right-from-square" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Certifications;
