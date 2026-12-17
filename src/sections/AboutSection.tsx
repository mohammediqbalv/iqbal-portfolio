import { useState } from 'react';
import { site } from '../data/site';
import { PortfolioSection } from './PortfolioSection';
import { playSkillHover } from '../utils/audio';

interface AboutSectionProps {
  isOpen: boolean;
  isClosing: boolean;
  onBack: () => void;
}

export function AboutSection({ isOpen, isClosing, onBack }: AboutSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const bioParagraphs = site.bio.split('\n\n');
  const subHeadline = bioParagraphs[0];
  const restOfBio = bioParagraphs.slice(1);

  // Show only first paragraph initially, full paragraphs when expanded
  const displayedBio = isExpanded ? restOfBio : restOfBio.slice(0, 1);
  const skillGroups = [
    ['Full Stack Web Development', site.skills],
    ['DevOps & Automation', site.devOpsSkills],
    ['AWS & Cloud Technologies', site.cloudSkills],
    ['IT Technical Support', site.supportSkills],
    ['Database Management', site.databaseSkills],
    ['Tools & Platforms', site.toolSkills],
  ] as const;

  return (
    <PortfolioSection
      title="About Me"
      isOpen={isOpen}
      isClosing={isClosing}
      onBack={onBack}
    >
      <div className="about-layout">
        <h2 className="about-heading">
          Hi, my name is {site.name}.
        </h2>
        
        <div className="about-grid">
          <div className="about-left-col">
            <h3 className="about-subheadline">{subHeadline}</h3>
            
            <div className="about-skills-section">
              <h4 className="skills-title">Skills & Toolkit</h4>
              {skillGroups.map(([category, skills], groupIndex) => (
                <div key={category} style={{ marginBottom: '1rem' }}>
                  <h5 style={{ margin: '0 0 0.5rem', fontSize: '0.78rem' }}>{category}</h5>
                  <div className="skills-container">
                    {skills.map((skill, index) => (
                      <span
                        key={skill}
                        className="skill-badge"
                        onMouseEnter={() => playSkillHover(groupIndex * 20 + index)}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="about-right-col about-body">
            {displayedBio.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}

            {restOfBio.length > 1 && (
              <button
                type="button"
                className="read-more-btn"
                onClick={() => setIsExpanded(!isExpanded)}
                aria-expanded={isExpanded}
              >
                {isExpanded ? 'view less ↑' : 'read more ↓'}
              </button>
            )}
            <div style={{ marginTop: '1.5rem' }}>
              <h4 className="skills-title">Education</h4>
              {site.education.map((item) => (
                <p key={item.degree}>
                  <strong>{item.degree}</strong><br />
                  {item.institution}<br />
                  {item.university}<br />
                  {item.duration}{'status' in item ? ` · ${item.status}` : ''}
                </p>
              ))}
            </div>
            <div style={{ marginTop: '1.25rem' }}>
              <h4 className="skills-title">Certifications</h4>
              {site.certifications.map((item) => (
                <p key={item.title}>
                  <strong>{item.title}</strong><br />
                  {item.institution} · {'date' in item ? item.date : item.duration}
                </p>
              ))}
              <p><strong>Languages:</strong> {site.languages.join(', ')}</p>
              <p><strong>Location:</strong> {site.location}</p>
            </div>
          </div>
        </div>
      </div>
    </PortfolioSection>
  );
}
