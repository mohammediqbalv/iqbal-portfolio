import type { Project } from '../data/projects';

interface ProjectCardProps {
  project: Project;
  onOpen: () => void;
}

export function ProjectCard({ project, onOpen }: ProjectCardProps) {
  return (
    <button
      type="button"
      className="project-card"
      onClick={onOpen}
      data-interactive="true"
      aria-label={`Open project ${project.title}`}
    >
      <div className="project-thumb" aria-hidden="true">
        {project.image ? (
          <img src={project.image} alt="" />
        ) : (
          <span>PX //{project.id}</span>
        )}
      </div>
      <span className="project-id">PROJECT {project.id}</span>
      <h3 className="project-title">{project.title}</h3>
      <p className="project-desc">{project.description}</p>
      <div className="project-tech">
        {project.technologies.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </button>
  );
}
