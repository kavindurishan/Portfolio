import { SKILL_CATEGORIES } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

function Skills() {
  const [sectionRef, isVisible] = useScrollReveal();

  return (
    <section id="skills" className="section">
      <div
        ref={sectionRef}
        className={`container reveal${isVisible ? ' is-visible' : ''}`}
      >
        <div className="section-header">
          <span className="section-eyebrow">Capabilities</span>
          <h2 className="section-title">Technical &amp; Professional Skills</h2>
          <p className="section-subtitle">
            Technologies, frameworks, and leadership strengths I use to design and ship dependable software.
          </p>
        </div>

        <div className="skills-grid">
          {SKILL_CATEGORIES.map((category) => (
            <div className="skill-category-card" key={category.title}>
              <div className="skill-category-header">
                <div className={`skill-category-icon ${category.accent}`}>
                  <i className={category.icon} />
                </div>
                <h3>{category.title}</h3>
              </div>

              <div className="skill-pills">
                {category.skills.map((skill) => (
                  <span className="skill-pill" key={skill.name}>
                    <span className="skill-pill-dot" aria-hidden="true" />
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Skills;
