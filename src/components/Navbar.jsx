import { useState, useEffect } from 'react';
import { PROFILE } from '../data/portfolioData';

const NAV_ITEMS = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#education', label: 'Education' },
  { href: '#certifications', label: 'Certifications' },
  { href: '#leadership', label: 'Leadership' },
  { href: '#contact', label: 'Contact' },
];

function Navbar({ theme, onToggleTheme }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = ['hero', ...NAV_ITEMS.map((item) => item.href.slice(1))];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-120px 0px -55% 0px' }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleLinkClick = () => setIsOpen(false);

  return (
    <>
      <header className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="container navbar-inner">
          <a href="#hero" className="nav-brand" onClick={handleLinkClick}>
            <span className="nav-brand-mark">{PROFILE.initials}</span>
            <span>{PROFILE.shortName}</span>
          </a>

          <nav className="nav-links" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`nav-link${activeSection === item.href.slice(1) ? ' active' : ''}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              <i className={theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'} />
            </button>

            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn"
              aria-label="GitHub Profile"
              title="GitHub"
            >
              <i className="fa-brands fa-github" />
            </a>

            <a
              href={PROFILE.cvUrl}
              download="Kavindu_Rishan_Modarage_CV.pdf"
              className="btn btn-primary btn-sm nav-cv-desktop"
            >
              <i className="fa-solid fa-file-arrow-down" />
              Resume
            </a>

            <button
              type="button"
              className="icon-btn nav-mobile-toggle"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              aria-expanded={isOpen}
            >
              <i className={isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} />
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu${isOpen ? ' open' : ''}`} aria-hidden={!isOpen}>
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={activeSection === item.href.slice(1) ? 'active' : ''}
            onClick={handleLinkClick}
          >
            {item.label}
          </a>
        ))}
        <a
          href={PROFILE.cvUrl}
          download="Kavindu_Rishan_Modarage_CV.pdf"
          className="btn btn-primary"
          style={{ marginTop: 8 }}
          onClick={handleLinkClick}
        >
          <i className="fa-solid fa-file-arrow-down" />
          Download CV
        </a>
      </div>
    </>
  );
}

export default Navbar;
