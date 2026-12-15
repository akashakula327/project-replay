import api from "../services/api";
import { useState, useEffect } from "react";
import Button from "../components/Button";

const paths = {
  check: `<path d="m5 12 4 4L19 6"/>`,
  commit: `<circle cx="12" cy="12" r="4"/><path d="M2 12h6m8 0h6"/>`,
  issue: `<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3h.01"/>`,
  pull_request: `<path d="M6 7v10M18 17V9l-5-5m0 0v5m0-5h5"/><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>`,
  search: `<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>`
};

const icon = (name) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] || paths.search }} />
);

const Activity = () => {
  const [activities, setActivities] = useState([]);
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState("all");
  const [author, setAuthor] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [activitiesRes, projectsRes] = await Promise.all([
          api.get("/activity"),
          api.get("/projects")
        ]);
        setActivities(activitiesRes.data);
        setProjects(projectsRes.data);
      } catch {
        setError("Unable to load activity");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredActivities = activities.filter(a =>
    (filter === "all" || a.type === filter) &&
    (author === "all" || a.author === author)
  );

  const authors = [...new Set(activities.map(a => a.author))];

  if (loading) return <div className="panel">Loading activity...</div>;
  if (error) return <div className="panel">Error: {error}</div>;

  const typeLabels = { all: "All activity", commit: "Commits", issue: "Issues", pull_request: "Pull requests", ci: "CI runs" };

  return (
    <div className="activity-page">
      <div className="pagehead">
        <div>
          <div className="eyebrow">Workspace / Activity</div>
          <h1>Repository activity</h1>
          <p className="muted">Explore development events across your imported repositories.</p>
        </div>
      </div>

      <div className="notice">Repository activity includes contributions from other developers. Author filtering does not prove personal work.</div>

      <div className="toolbar">
        {Object.entries(typeLabels).map(([key, label]) => (
          <Button
            key={key}
            variant={filter === key ? "primary" : "outline"}
            data-action={`filter:${key}`}
            onClick={() => setFilter(key)}
          >
            {label}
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
                  <span className="small">{projects.find(p => p._id === a.projectId)?.name || "Unknown"} · @{a.author} · {new Date(a.occurredAt).toLocaleDateString()}</span>
                </div>
                <span className="tag purple">{({ commit: 'Commit', issue: 'Issue', pull_request: 'Pull request', ci: 'CI run' })[a.type] || a.type}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">No activity matches this selection.</div>
        )}
      </section>
    </div>
  );
};

export default Activity;