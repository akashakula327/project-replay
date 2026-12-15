import api from "../services/api";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Button from "../components/Button";

const paths = {
  export: `<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>`,
  replay: `<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7M12 7v5l3 2"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
  activity: `<path d="M2 12h5l3-8 4 16 3-8h5"/>`,
  folder: `<path d="M3 7V5h7l2 2h9v13H3z"/>`,
  check: `<path d="m5 12 4 4L19 6"/>`,
  tasks: `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 12 3 3 5-6"/>`
};

const icon = (name) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] || paths.folder }} />
);

const Replay = () => {
  const { id } = useParams();
  const [replay, setReplay] = useState(null);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(id || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const response = await api.get("/projects");
        setProjects(response.data);
        if (!response.data.length) setLoading(false);
        else if (!id) {
          setSelectedProject(response.data[0]._id);
        }
      } catch {
        setLoading(false);
        setError("Unable to load projects");
      }
    };
    loadProjects();
  }, [id]);

  useEffect(() => {
    if (!selectedProject) return;
    const loadReplay = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/projects/${selectedProject}/replay`);
        setReplay(response.data);
      } catch {
        setError("Unable to generate work briefing");
      } finally {
        setLoading(false);
      }
    };
    loadReplay();
  }, [selectedProject]);

  const handleProjectChange = (e) => {
    setLoading(true);
    setSelectedProject(e.target.value);
  };

  if (loading) return <div className="panel">Preparing project briefing...</div>;
  if (error) return <div className="panel">Error: {error}</div>;
  if (!replay) return <div className="panel">No project selected</div>;

  const project = projects.find(p => p._id === selectedProject) || replay.project;
  const session = replay.previousSession;
  const tasks = replay.pendingTasks || [];

  return (
    <div className="replay-page">
      <div className="pagehead">
        <div>
          <div className="eyebrow">Work / Replay</div>
          <h1>Resume your work</h1>
          <p className="muted">Reconstruct context from sessions, tasks and repository activity.</p>
        </div>
        <div className="actions">
          <select id="replayProject" value={selectedProject} onChange={handleProjectChange} className="field" style={{ width: "auto", minWidth: "200px" }}>
            {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <Button variant="primary" data-action="export" icon="export" onClick={() => exportContext(selectedProject)}>
            Export context
          </Button>
        </div>
      </div>

      <div className="hero">
        <div>
          <div className="eyebrow" style={{ color: '#c8c6e5' }}>CONTEXT BRIEFING</div>
          <h2>{project.name} — pick up where you left off</h2>
          <p>{session?.notes || 'Record your first session to build context.'}</p>
        </div>
        <Button variant="secondary" icon="export" onClick={() => exportContext(selectedProject)}>
          Export context
        </Button>
      </div>

      <div className="grid two">
        <section className="panel">
          <h2>Last work session</h2>
          {session ? (
            <>
              <h3>{session.title || "Untitled session"}</h3>
              <p className="small">{new Date(session.endedAt || session.startedAt).toLocaleDateString()} · {Math.round((new Date(session.endedAt) - new Date(session.startedAt)) / 60000) + " min"}</p>
              <p>{session.notes || "No notes recorded."}</p>
            </>
          ) : (
            <div className="empty">No recorded sessions.</div>
          )}
        </section>

        <section className="panel">
          <h2>Recommended next actions</h2>
          {tasks.length > 0 ? (
            tasks.map(t => (
              <div key={t._id} className="rowitem">
                <Button to="/tasks" aria-label="Open tasks" variant="secondary" icon={t.status === 'done' ? 'check' : 'tasks'} />
                <div className="grow">
                  <h3>{t.title}</h3>
                  <span className="small">{t.project?.name || project.name}</span>
                </div>
                <span className={`tag ${t.priority === 'high' ? 'orange' : ''}`}>{t.priority}</span>
                <span className={`tag ${t.status === 'done' ? 'green' : 'purple'}`}>{t.status}</span>
              </div>
            ))
          ) : (
            <div className="empty">No pending tasks.</div>
          )}
        </section>
      </div>

      <section className="panel">
        <h2>Repository changes</h2>
        {replay.recentActivity?.length > 0 ? (
          <div className="timeline">
            {replay.recentActivity.map(a => (
              <div key={a._id} className="rowitem">
                <span className="avatar">{icon(a.type === 'ci' ? 'check' : a.type)}</span>
                <div className="grow">
                  <h3>{a.title}</h3>
                  <span className="small">{a.author} · {new Date(a.occurredAt).toLocaleDateString()}</span>
                </div>
                <span className="tag purple">{a.type}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">No recent repository activity.</div>
        )}
      </section>
    </div>
  );
};

const exportContext = (projectId) => {
  api.get(`/projects/${projectId}/context`).then(response => {
    const data = response.data;

    const blob = new Blob([data], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'CONTEXT.md';
    link.click();
    URL.revokeObjectURL(url);
  }).catch(() => window.alert("Unable to export context."));
};

export default Replay;