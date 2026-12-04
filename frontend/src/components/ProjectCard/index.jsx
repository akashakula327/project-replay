import {
  FolderCode,
  FolderGit2,
  GitBranch,
  UserRound,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import "./index.css";

const ProjectCard = ({ project }) => {
  const {
    _id,
    name,
    description,
    branch,
    owner,
    githubUrl,
  } = project;

  return (
    <article className="project-card">
      <div className="project-card-header">

        <div className="project-icon">
          <FolderCode size={25} />
        </div>

        <div className="project-heading">
          <h2 className="project-name">{name}</h2>
          <p className="project-owner">{owner}</p>
        </div>

        <a
          href={githubUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${name} on GitHub`}
          className="project-github-link"
        >
          <FolderGit2 size={23} />
        </a>

      </div>

      <p className="project-description">
        {description || "No description available"}
      </p>

      <div className="project-meta">

        <span className="project-meta-item">
          <GitBranch size={16} />
          {branch || "main"}
        </span>

        <span className="project-meta-item">
          <UserRound size={16} />
          {owner}
        </span>

      </div>

      <div className="project-card-actions">

        <Link
          to={`/projects/${_id}`}
          className="view-project-button"
        >
          View Project
        </Link>

        <Link
          to={`/projects/${_id}/resume`}
          className="resume-project-button"
        >
          Resume Work
          <ArrowRight size={16} />
        </Link>

      </div>
    </article>
  );
};

export default ProjectCard;