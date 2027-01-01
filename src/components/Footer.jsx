import { PROFILE } from '../data/portfolioData';

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#hero" className="nav-brand">
              <span className="nav-brand-mark">{PROFILE.initials}</span>
              <span>{PROFILE.name}</span>
            </a>
            <p>
              Software Engineering undergraduate at SLIIT passionate about building clean,
              scalable, and user-centered web &amp; backend applications.
            </p>
            <div className="hero-socials">
              <a
                href={PROFILE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
                aria-label="GitHub"
              >
                <i className="fa-brands fa-github" />
              </a>
              <a
                href={PROFILE.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
                aria-label="LinkedIn"
              >
                <i className="fa-brands fa-linkedin-in" />
              </a>
              <a
                href={PROFILE.socials.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
                aria-label="WhatsApp"
              >
                <i className="fa-brands fa-whatsapp" />
              </a>
              <a
                href={PROFILE.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
                aria-label="Facebook"
              >
                <i className="fa-brands fa-facebook-f" />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Navigation</h4>
            <ul>
              <li><a href="#about">About</a></li>
              <li><a href="#skills">Skills</a></li>
              <li><a href="#projects">Projects</a></li>
              <li><a href="#education">Education</a></li>
              <li><a href="#certifications">Certifications</a></li>
              <li><a href="#leadership">Leadership</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact &amp; Resume</h4>
            <div className="footer-contact-list">
              <a href={PROFILE.socials.email}>
                <i className="fa-solid fa-envelope" />
                {PROFILE.email}
              </a>
              <a href={`tel:${PROFILE.phoneRaw}`}>
                <i className="fa-solid fa-phone" />
                {PROFILE.phone}
              </a>
              <a href={PROFILE.socials.maps} target="_blank" rel="noopener noreferrer">
                <i className="fa-solid fa-location-dot" />
                {PROFILE.location}
              </a>
              <a
                href={PROFILE.cvUrl}
                download="Kavindu_Rishan_Modarage_CV.pdf"
                style={{ color: 'var(--accent-primary)', fontWeight: 600, marginTop: 6 }}
              >
                <i className="fa-solid fa-file-arrow-down" />
                Download CV (PDF)
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {year} {PROFILE.name}. All rights reserved.</span>
          <span>Built with React &amp; Vite</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
