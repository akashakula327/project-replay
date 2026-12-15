import "./index.css";
import { Link } from "react-router-dom";

const paths = {
  folder: `<path d="M3 7V5h7l2 2h9v13H3z"/>`,
  arrow: `<path d="M5 12h14m-6-6 6 6-6 6"/>`,
  branch: `<circle cx="6" cy="5" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10M18 8c0 6-12 2-12 7"/>`
};

const icon = (name) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] || paths.folder }} />
);

const ProjectCard = ({ project, tasks = [] }) => {
  const items = tasks.filter(task => task.projectId === project._id);
  const completed = items.filter(task => task.status === "done").length;
  const progress = items.length ? Math.round(completed * 100 / items.length) : 0;

  return (
    <Link className="panel project" to={"/projects/" + project._id}>
      <div className="inline">
        <span className="avatar">{project.name.slice(0, 2).toUpperCase()}</span>
        <div className="grow"></div>
        <span className="tag green">{completed}/{items.length} tasks</span>
      </div>
      <h3>{project.name}</h3>
      <div className="small">{project.owner}</div>
      <p className="muted" style={{ marginTop: "12px" }}>{project.description || "No description available"}</p>
      <div className="small">Task progress · {progress}%</div>
      <div className="progress"><span style={{ width: `${progress}%` }}></span></div>
      <div className="projectfooter">
        <span className="small inline">{icon('branch')}{project.branch || "main"}</span>
        <span className="small">{project.lastSyncedAt ? new Date(project.lastSyncedAt).toLocaleDateString() : "Never synced"} {icon('arrow')}</span>
      </div>
    </Link>
  );
};

export default ProjectCard;