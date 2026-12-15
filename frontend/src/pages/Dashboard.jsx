import WorkDialog from "../components/WorkDialog";
import api from "../services/api";
import { useState, useEffect } from "react";
import ProjectCard from "../components/ProjectCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import MetricCard from "../components/MetricCard";
import Button from "../components/Button";


const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activity, setActivity] = useState([]);

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    async function loadProjects() {
      try {
        const [response, taskList, sessionList, events] = await Promise.all(
          ["/projects", "/tasks", "/sessions", "/activity"].map(path => api.get(path))
        );
        setError("");
        setTasks(taskList.data);
        setSessions(sessionList.data);
        setActivity(events.data);
        setProjects(response.data);
      } catch {
        setError("Unable to load dashboard projects");
      } finally {
        setLoading(false);
      }
    }
    loadProjects();
  }, [attempt]);

  const pending = tasks.filter(t => t.status !== "done");
  if (loading) return <LoadingSpinner message="Loading workspace..." />;
  if (error) return <ErrorMessage message={error} onRetry={() => { setLoading(true); setAttempt(n => n + 1); }} />;

  return (
    <div className="dashboard-page">
      <div className="pagehead">
        <div>
          <div className="eyebrow">Workspace / Overview</div>
          <h1>Welcome back, developer</h1>
          <p className="muted">Pick up exactly where you left off.</p>
        </div>
        <div className="actions">
          <WorkDialog kind="project" onSaved={p => setProjects(prev => [p, ...prev])}>Import repository</WorkDialog>
        </div>
      </div>

      <div className="hero">
        <div>
          <div className="eyebrow" style={{ color: '#c8c6e5' }}>YOUR NEXT MOVE</div>
          <h2>{projects.length ? "Resume " + projects[0].name : "Connect your first project"}</h2>
          <p>{projects.length ? "Review pending tasks, session notes and repository changes." : "Import a public GitHub repository to get started."}</p>
        </div>
        <Button variant="primary" data-action="replay" icon="replay" to={projects.length ? "/replay" : "/projects"}>
          {projects.length ? "Replay my work" : "View projects"}
        </Button>
      </div>

      <div className="grid metrics">
        <MetricCard
          title="Total projects"
          count={projects.length}
          icon="folder"
          detail="Across your workspace"
        />
        <MetricCard
          title="Pending tasks"
          count={pending.length}
          icon="tasks"
          detail="Ready for your next session"
        />
        <MetricCard
          title="Work sessions"
          count={sessions.length}
          icon="clock"
          detail="Recorded development sessions"
        />
        <MetricCard
          title="Repository events"
          count={activity.length}
          icon="activity"
          detail="Recent repository activity"
        />
      </div>

      <div className="grid two">
        <section className="panel">
          <div className="section-head">
            <h2>Your focus today</h2>
            <Button variant="outline" data-action="tasks" to="/tasks">All tasks</Button>
          </div>
          {pending.length ? pending.slice(0, 4).map(t => <div className="rowitem" key={t._id}>{t.title}</div>) : <EmptyState title="No tasks yet" message="Create your first task to get started." />}
        </section>

        <section className="panel">
          <div className="section-head">
            <h2>Recent activity</h2>
            <Button variant="outline" data-action="activity" to="/activity">View all</Button>
          </div>
          {activity.length ? activity.slice(0, 4).map(a => <div className="rowitem" key={a._id}>{a.title}</div>) : <EmptyState title="No activity" message="Import a GitHub repository to see activity." />}
        </section>
      </div>

      <div className="section-head">
        <h2>Recent projects</h2>
        <Button variant="outline" data-action="projects" to="/projects">All projects</Button>
      </div>

      <div className="grid three">
        {projects.length === 0 ? (
          <EmptyState title="No projects yet" message="Import your first GitHub repository." />
        ) : (
          projects.slice(0, 3).map((project) => (
            <ProjectCard key={project._id} project={project} tasks={tasks} />
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;