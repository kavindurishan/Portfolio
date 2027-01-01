import { ABOUT_HIGHLIGHTS, PROFILE } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

function About() {
  const [sectionRef, isVisible] = useScrollReveal();

  return (
    <section id="about" className="section section-subtle">
      <div
        ref={sectionRef}
        className={`container reveal${isVisible ? ' is-visible' : ''}`}
      >
        <div className="section-header">
          <span className="section-eyebrow">About Me</span>
          <h2 className="section-title">
            Driven by clean engineering &amp; practical problem solving.
          </h2>
          <p className="section-subtitle">
            Combining strong software engineering fundamentals with a leadership-first mindset.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-photo-card">
            <img src="/images/propic.png" alt={`${PROFILE.name} portrait`} />
          </div>

          <div>
            <div className="about-bio">
              <p>
                Hello! I&apos;m <strong>{PROFILE.name}</strong>, an energetic and goal-driven{' '}
                <strong>Software Engineering undergraduate at SLIIT</strong> with a clear logical
                mindset and a practical approach to solving real-world engineering challenges.
              </p>
              <p>
                My journey into software development began with curiosity about how modern web
                applications work behind the scenes. Since then, I&apos;ve been expanding my
                expertise across <strong>frontend and backend development</strong> — building
                responsive React interfaces, structured Java &amp; Spring Boot backends, and
                full-stack applications from inception to completion.
              </p>
              <p>
                Beyond code, I actively contribute to student communities as a{' '}
                <strong>Batch Representative</strong> and{' '}
                <strong>Committee Member of the Faculty of Computing Student Community</strong> at
                SLIIT. My goal is to add lasting value to fast-growing engineering teams through
                clean code, collaboration, and ownership.
              </p>
            </div>

            <div className="about-highlights">
              {ABOUT_HIGHLIGHTS.map((item) => (
                <div className="highlight-card" key={item.title}>
                  <div className="highlight-icon">
                    <i className={item.icon} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
