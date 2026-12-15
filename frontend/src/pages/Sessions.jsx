import WorkDialog from "../components/WorkDialog";
import MetricCard from "../components/MetricCard";
import api from "../services/api";
import { useState, useEffect } from "react";



const Sessions = ({ projectId }) => {
  const [projects, setProjects] = useState([]);
  const [sessions, setSessions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSessions = async () => {
      setLoading(true);
      try {
        const [response, list] = await Promise.all([
          api.get(projectId ? "/projects/" + projectId + "/sessions" : "/sessions"),
          api.get("/projects")
        ]);
        setProjects(list.data.filter(p => !projectId || p._id === projectId));
        setSessions(response.data);
      } catch {
        setError("Unable to load sessions");
      } finally {
        setLoading(false);
      }
    };
    loadSessions();
  }, [projectId]);

  const sessionStart = sessions.find(s => s.status === "active");

  if (loading) return <div className="panel">Loading sessions...</div>;
  if (error) return <div className="panel">Error: {error}</div>;

  const sessionTable = () => {
    if (!sessions.length) return <div className="empty">No sessions yet.</div>;
    return (
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Session</th>
              <th>Project</th>
              <th>Date</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map(s => (
              <tr key={s._id || s.id}>
                <td>
                  <strong>{s.title}</strong>
                  <div className="small">{s.notes}</div>
                </td>
                <td>{projects.find(p => p._id === s.projectId)?.name || "Unknown"}</td>
                <td>{new Date(s.startedAt).toLocaleDateString()}</td>
                <td>{s.status === "active" ?
                  <WorkDialog kind="end" session={s} onSaved={saved => setSessions(prev => prev.map(item => item._id === saved._id ? saved : item))}>Stop session</WorkDialog>
                  : Math.round((new Date(s.endedAt) - new Date(s.startedAt)) / 60000) + " min"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="sessions-page">
      <div className="pagehead">
        <div>
          <div className="eyebrow">Work / Sessions</div>
          <h1>Work sessions</h1>
          <p className="muted">Capture what you worked on, decisions and blockers.</p>
        </div>
        <div className="actions">
          <WorkDialog kind="session" projects={projects} onSaved={session => setSessions(prev => [session, ...prev])}>Start session</WorkDialog>
        </div>
      </div>

      <div className="grid metrics">
        <MetricCard title="Sessions" count={sessions.length} icon="clock" detail="Recorded sessions" />
        <MetricCard title="Active session" count={sessionStart ? "Running" : "None"} icon="activity" detail="Session timer" />
        <MetricCard title="Projects tracked" count={new Set(sessions.map(s => s.projectId)).size} icon="folder" detail="With saved context" />
        <MetricCard title="Context notes" count={sessions.filter(s => s.notes).length} icon="replay" detail="Ready for replay" />
      </div>

      {sessionStart && (
        <div className="notice">Session running since {new Date(sessionStart.startedAt).toLocaleTimeString()} · {sessionStart.title}</div>
      )}

      <section className="panel">
        <h2>Session history</h2>
        {sessionTable()}
      </section>
    </div>
  );
};

export default Sessions;