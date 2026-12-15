import MetricCard from "../components/MetricCard";
import api from "../services/api";
import { useState, useEffect } from "react";
import Button from "../components/Button";


const Reports = () => {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [projectsRes, tasksRes, sessionsRes, activityRes] = await Promise.all([
          api.get("/projects"),
          api.get("/tasks"),
          api.get("/sessions"),
          api.get("/activity")
        ]);
        setProjects(projectsRes.data);
        setTasks(tasksRes.data);
        setSessions(sessionsRes.data);
        setActivity(activityRes.data);
      } catch {
        setError("Unable to load reports");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return <div className="panel">Loading reports...</div>;
  if (error) return <div className="panel">Error: {error}</div>;

  const completedTasks = tasks.filter(t => t.status === 'done').length;

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + index);
    const count = sessions.filter(s => new Date(s.startedAt).toDateString() === date.toDateString()).length;
    return { label: date.toLocaleDateString(undefined, { weekday: "short" }), count };
  });
  const peak = Math.max(1, ...days.map(day => day.count));

  return (
    <div className="reports-page">
      <div className="pagehead">
        <div>
          <div className="eyebrow">Workspace / Insights</div>
          <h1>Reports</h1>
          <p className="muted">Understand development patterns using recorded workspace data.</p>
        </div>
        <div className="actions">
          <Button variant="secondary" to="/replay" icon="export">
            Open replay
          </Button>
        </div>
      </div>

      <div className="grid metrics">
        <MetricCard title="Projects" count={projects.length} icon="folder" detail="Workspace total" />
        <MetricCard title="Completed tasks" count={completedTasks} icon="check" detail="Recorded completions" />
        <MetricCard title="Sessions" count={sessions.length} icon="clock" detail="Recorded sessions" />
        <MetricCard title="Activity events" count={activity.length} icon="activity" detail="Repository-wide" />
      </div>

      <div className="grid two">
        <section className="panel">
          <h2>Session activity · last 7 days</h2>
          <div className="bar-chart">
            {days.map(({ label, count }, i) => (
              <div key={i} className="bar-col">
                <div className="bar" style={{ height: `${count * 95 / peak}px` }}></div>
                {label} {count}
              </div>
            ))}
          </div>
          <p className="small" style={{ marginTop: "10px" }}>Sessions started each day, based on the latest 50 records.</p>
        </section>

        <section className="panel">
          <h2>Project task distribution</h2>
          {projects.map(p => (
            <div key={p._id} className="rowitem">
              <span className="grow">{p.name}</span>
              <span className="tag purple">{tasks.filter(t => t.projectId === p._id).length} tasks</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};

export default Reports;