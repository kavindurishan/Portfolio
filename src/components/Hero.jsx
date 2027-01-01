import { useTypingEffect } from '../hooks/useTypingEffect';
import { PROFILE } from '../data/portfolioData';

function Hero() {
  const roleText = useTypingEffect(
    [PROFILE.role, ...PROFILE.secondaryRoles],
    { typingSpeed: 65, deletingSpeed: 38, pauseDuration: 2000 }
  );

  return (
    <section id="hero" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-content">
            <div className="hero-status">
              <span className="status-dot" />
              <span>{PROFILE.availability}</span>
            </div>

            <h1 className="hero-title">
              Hi, I&apos;m{' '}
              <span className="hero-title-gradient">{PROFILE.name}</span>
            </h1>

            <div className="hero-role-row" aria-label="Roles">
              <span className="hero-role-prefix">&gt;_</span>
              <span>{roleText}</span>
              <span className="typing-cursor" aria-hidden="true" />
            </div>

            <p className="hero-description">{PROFILE.tagline}</p>

            <div className="hero-cta-group">
              <a href="#projects" className="btn btn-primary">
                <i className="fa-solid fa-arrow-down-right" />
                View Projects
              </a>
              <a
                href={PROFILE.cvUrl}
                download="Kavindu_Rishan_Modarage_CV.pdf"
                className="btn btn-secondary"
              >
                <i className="fa-solid fa-file-arrow-down" />
                Download CV
              </a>
              <a href="#contact" className="btn btn-ghost">
                <i className="fa-solid fa-envelope" />
                Contact Me
              </a>
            </div>

            <div className="hero-meta-row">
              <div className="hero-socials">
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-btn"
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <i className="fa-brands fa-github" />
                </a>
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-btn"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <i className="fa-brands fa-linkedin-in" />
                </a>
                <a
                  href={PROFILE.socials.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-btn"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                >
                  <i className="fa-brands fa-whatsapp" />
                </a>
                <a
                  href={PROFILE.socials.email}
                  className="icon-btn"
                  aria-label="Email"
                  title="Email"
                >
                  <i className="fa-solid fa-envelope" />
                </a>
              </div>

              <span className="hero-meta-divider" aria-hidden="true" />

              <span className="hero-location">
                <i className="fa-solid fa-location-dot" />
                {PROFILE.location}
              </span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-portrait-card">
              <div className="hero-portrait-frame">
                <img
                  src="/images/propic2.png"
                  alt={PROFILE.name}
                  className="hero-portrait-img"
                />
              </div>
              <div className="hero-card-footer">
                <div className="hero-card-info">
                  <strong>{PROFILE.shortName}</strong>
                  <span>BSc (Hons) Software Engineering · SLIIT</span>
                </div>
                <span className="hero-card-badge">Full-Stack</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
