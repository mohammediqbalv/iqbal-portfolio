import { useEffect, useRef } from 'react';
import type { Project } from '../data/projects';

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="project-modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="section-kicker">PROJECT {project.id}</p>
        <h3 id="project-modal-title" className="section-title">
          {project.title}
        </h3>
        <div
          className="project-thumb"
          style={{ margin: '1rem 0' }}
          aria-hidden="true"
        >
          {project.image ? (
            <img src={project.image} alt="" />
          ) : (
            <span>THUMBNAIL</span>
          )}
        </div>
        <p className="about-bio">{project.description}</p>
        <div className="project-tech" style={{ marginTop: '1rem' }}>
          {project.technologies.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="project-modal-actions">
          <a
            className="pixel-btn is-primary"
            href={project.demo}
            target="_blank"
            rel="noreferrer"
            data-interactive="true"
          >
            DEMO
          </a>
          <a
            className="pixel-btn"
            href={project.github}
            target="_blank"
            rel="noreferrer"
            data-interactive="true"
          >
            GITHUB
          </a>
          <button
            ref={closeRef}
            type="button"
            className="pixel-btn"
            onClick={onClose}
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
