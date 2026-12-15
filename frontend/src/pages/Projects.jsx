import WorkDialog from "../components/WorkDialog";
import ProjectCard from "../components/ProjectCard";
import api from "../services/api";
import { useState, useEffect } from "react";
import SearchInput from "../components/SearchInput";


const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [query, setQuery] = useState("");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProjects = async () => {
      setLoading(true);
      try {
        const [response, taskList] = await Promise.all([api.get("/projects"), api.get("/tasks")]);
        setTasks(taskList.data);
        setProjects(response.data);
      } catch {
        setError("Unable to load projects");
      } finally {
        setLoading(false);
      }
    };
    loadProjects();
  }, []);

  const filteredProjects = projects.filter(p =>
    (p.name + " " + p.owner).toLowerCase().includes(query.toLowerCase())
  );

  if (loading) return <div className="panel">Loading projects...</div>;
  if (error) return <div className="panel">Error: {error}</div>;

  return (
    <div className="projects-page">
      <div className="pagehead">
        <div>
          <div className="eyebrow">Workspace / Projects</div>
          <h1>Projects</h1>
          <p className="muted">Manage repositories and their development context.</p>
        </div>
        <div className="actions">
          <WorkDialog kind="project" onSaved={p => setProjects(prev => [p, ...prev])}>Import repository</WorkDialog>
        </div>
      </div>

      <div className="toolbar">
        <SearchInput placeholder="Search projects…" value={query} onChange={e => setQuery(e.target.value)} />
      </div>

      <div className="grid three">
        {filteredProjects.length > 0 ? (
          filteredProjects.map(p => <ProjectCard key={p._id} project={p} tasks={tasks} />)
        ) : (
          <div className="empty">No matching projects.</div>
        )}
      </div>
    </div>
  );
};

export default Projects;