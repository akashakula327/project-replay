import Tasks from "./Tasks";
import Sessions from "./Sessions";
import ResumeWork from "./ResumeWork";
import WorkDialog from "../components/WorkDialog";
import api from "../services/api";
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Button from "../components/Button";

const paths = {
  replay: `<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7M12 7v5l3 2"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
  sync: `<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>`,
  folder: `<path d="M3 7V5h7l2 2h9v13H3z"/>`,
  branch: `<circle cx="6" cy="5" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10M18 8c0 6-12 2-12 7"/>`
};

const icon = (name) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] || paths.folder }} />
);

const ProjectDetails = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [activities, setActivities] = useState([]);
  const [tab, setTab] = useState("Overview");
  const [filter, setFilter] = useState("all");
  const [author, setAuthor] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const loadProject = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get(`/projects/${id}`);
        setProject(response.data);
        const tasks = await api.get("/projects/" + id + "/tasks");
        setPending(tasks.data.filter(t => t.status !== "done"));
      } catch {
        setError("Unable to load project");
      } finally {
        setLoading(false);
      }
    };
    loadProject();
  }, [id]);

  useEffect(() => {

    const loadActivity = async () => {
      try {
        const response = await api.get(`/projects/${id}/activity`);
        setActivities(response.data);
      } catch {
        setNotice("Activity could not be loaded.");
      }
    };
    loadActivity();
  }, [id]);

  const syncActivity = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      await api.post(`/projects/${id}/sync`);
      setActivities((await api.get("/projects/" + id + "/activity")).data);
      setProject((await api.get("/projects/" + id)).data);
      setNotice("Repository synchronized.");
    } catch (err) {
      setNotice(err.response?.data?.message || "Synchronization failed.");
    } finally {
      setSyncing(false);
    }
  };

  const filteredActivities = activities.filter(a =>
    (filter === "all" || a.type === filter) &&
    (author === "all" || a.author === author)
  );

  const authors = [...new Set(activities.map(a => a.author))];

  if (loading) return <div className="panel">Loading project...</div>;
  if (error) return <div className="panel">Error: {error}</div>;
  if (!project) return <div className="empty">Project not found.</div>;

  const tabs = ['Overview', 'Activity', 'Tasks', 'Sessions', 'Replay', 'Settings'];

  const renderContent = () => {
    if (tab === 'Overview') {
      return (
        <>
          <div className="grid two">
            <section className="panel">
              <h2>Project context</h2>
              <p className="muted">{project.description || "No description available"}</p>
              <div className="rowitem">
                {icon('branch')}
                <span className="grow">Tracked branch</span>
                {project.branch || "main"}
              </div>
              <div className="rowitem">
                {icon('clock')}
                <span className="grow">Last synchronization</span>
                <span className="small">{project.lastSyncedAt ? new Date(project.lastSyncedAt).toLocaleString() : "Never"}</span>
              </div>
              <div className="rowitem">
                {icon('folder')}
                <span className="grow">Repository</span>
                {project.owner}/{project.repo}
              </div>
            </section>

            <section className="panel">
              <h2>Next steps</h2>
              {pending.length ? pending.map(t => <p key={t._id}>{t.title}</p>) : <p>No pending tasks for this project.</p>}
            </section>
          </div>

          <section className="panel">
            <h2>Recent repository activity</h2>
            {activities.length > 0 ? (
              <div className="timeline">
                {activities.slice(0, 3).map(a => (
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
              <div className="empty">No recent activity.</div>
            )}
          </section>
        </>
      );
    }

    if (tab === 'Activity') {
      return (
        <>
          <div className="notice">Repository activity includes contributions from other developers. Author filtering does not prove personal work.</div>
          <div className="toolbar">
            {['all', 'commit', 'issue', 'pull_request', 'ci'].map((v, i) => (
              <Button
                key={v}
                variant={filter === v ? "primary" : "outline"}
                onClick={() => setFilter(v)}
              >
                {['All activity', 'Commits', 'Issues', 'Pull requests', 'CI runs'][i]}
              </Button>
            ))}
            <select id="author" value={author} onChange={e => setAuthor(e.target.value)} className="field" style={{ width: "auto", minWidth: "180px" }}>
              <option value="all">All contributors</option>
              {authors.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <section className="panel">
            <h2>Timeline</h2>
            {filteredActivities.length > 0 ? (
              <div className="timeline">
                {filteredActivities.map(a => (
                  <div key={a._id} className="rowitem">
                    <span className="avatar">{icon(a.type === 'ci' ? 'check' : a.type)}</span>
                    <div className="grow">
                      <h3>{a.title}</h3>
                      <span className="small">{a.project?.name || project.name} · @{a.author} · {new Date(a.occurredAt).toLocaleDateString()}</span>
                    </div>
                    <span className="tag purple">{({ commit: 'Commit', issue: 'Issue', pull_request: 'Pull request', ci: 'CI run' })[a.type] || a.type}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty">No activity matches this selection.</div>
            )}
          </section>
        </>
      );
    }

    if (tab === "Tasks") return <Tasks projectId={id} onTasksChange={setPending} />;
    if (tab === "Sessions") return <Sessions projectId={id} />;
    if (tab === "Replay") return <ResumeWork />;

    return (
      <section className="panel">
        <h2>Repository settings</h2>
        <p>Tracked branch: {project.branch}</p>
        <a href={project.githubUrl}>View repository on GitHub</a>
      </section>
    );
  };

  return (
    <div className="project-details-page">
      <Link to="/projects" className="back-to-projects">
        {icon('arrow')} Back to Projects
      </Link>

      <div className="pagehead">
        <div>
          <div className="eyebrow">Projects / {project.name}</div>
          <h1>{project.name}</h1>
          <p className="muted">{project.owner}/{project.repo} · {project.branch || "main"}</p>
        </div>
        <div className="actions">
          <Button variant="secondary" data-action="sync" icon="sync" onClick={syncActivity} disabled={syncing}>
            {syncing ? "Synchronizing…" : "Sync GitHub"}
          </Button>
          {tab !== "Sessions" && <WorkDialog kind="session" projects={[project]} onSaved={() => setTab("Sessions")}>Start session</WorkDialog>}
        </div>
      </div>

      <div className="tabs">
        {tabs.map(t => (
          <button
            key={t}
            className={`tab ${tab === t ? "active" : ""}`}
            onClick={() => { setTab(t); setFilter("all"); setAuthor("all"); }}
          >
            {t}
          </button>
        ))}
      </div>

      {notice && <p role="status">{notice}</p>}
      {renderContent()}
    </div>
  );
};

export default ProjectDetails;