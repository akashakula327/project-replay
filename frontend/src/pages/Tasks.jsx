import WorkDialog from "../components/WorkDialog";
import api from "../services/api";
import { useState, useEffect } from "react";
import Button from "../components/Button";


const Tasks = ({ projectId, onTasksChange }) => {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [boardView, setBoardView] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true);
      try {
        const [response, list] = await Promise.all([
          api.get(projectId ? "/projects/" + projectId + "/tasks" : "/tasks"),
          api.get("/projects")
        ]);
        setProjects(list.data.filter(p => !projectId || p._id === projectId));
        setTasks(response.data);
      } catch {
        setError("Unable to load tasks");
      } finally {
        setLoading(false);
      }
    };
    loadTasks();
  }, [projectId]);

  useEffect(() => {
    if (!loading && !error) onTasksChange?.(tasks.filter(t => t.status !== "done"));
  }, [tasks, loading, error, onTasksChange]);

  const columns = [
    { status: "todo", label: "To do" },
    { status: "in_progress", label: "In progress" },
    { status: "done", label: "Done" }
  ];
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const move = async (task, toggle = false) => {
    const next = { todo: "in_progress", in_progress: "done", done: "todo" };
    const status = toggle && task.status !== "done" ? "done" : next[task.status];
    setSaving(true);
    setSaveError("");
    try {
      const { data } = await api.patch("/tasks/" + task._id, { status });
      setTasks(prev => prev.map(t => t._id === task._id ? data : t));
    } catch {
      setSaveError("Could not update task. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="panel">Loading tasks...</div>;
  if (error) return <div className="panel">Error: {error}</div>;

  return (
    <div className="tasks-page">
      <div className="pagehead">
        <div>
          <div className="eyebrow">Work / Tasks</div>
          <h1>Tasks</h1>
          <p className="muted">Organize your next actions and track progress.</p>
        </div>
        <div className="actions">
          <WorkDialog kind="task" projects={projects} onSaved={task => setTasks(prev => [task, ...prev])}>New task</WorkDialog>
        </div>
      </div>

      <div className="toolbar">
        <Button variant="outline" data-action="board" onClick={() => setBoardView(true)} className={boardView ? "primary" : ""}>
          Board view
        </Button>
        <Button variant="outline" data-action="list" onClick={() => setBoardView(false)} className={!boardView ? "primary" : ""}>
          List view
        </Button>
      </div>

      {saveError && <p role="alert">{saveError}</p>}
      {boardView ? (
        <div className="board">
          {columns.map(col => (
            <div key={col.status} className="lane">
              <div className="section-head">
                <h3>{col.label}</h3>
                <span className="tag purple">{tasks.filter(t => t.status === col.status).length}</span>
              </div>
              {tasks.filter(t => t.status === col.status).map(t => (
                <div key={t._id} className="panel">
                  <h3>{t.title}</h3>
                  <p className="small">{projects.find(p => p._id === t.projectId)?.name || "No project"}</p>
                  <div className="inline">
                    <span className={`tag ${t.priority === 'high' ? 'orange' : ''}`}>{t.priority}</span>
                    <Button variant="secondary" icon="arrow" disabled={saving} data-action={`advance:${t._id}`} onClick={() => move(t)}>
                      Move
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="panel">
          {tasks.map(t => (
            <div key={t._id} className="rowitem">
              <Button variant="secondary" aria-label="Toggle completion" icon={t.status === 'done' ? 'check' : 'tasks'} disabled={saving} data-action={`toggle:${t._id}`} onClick={() => move(t, true)} />
              <div className="grow">
                <h3>{t.title}</h3>
                <span className="small">{projects.find(p => p._id === t.projectId)?.name || "No project"}</span>
              </div>
              <span className={`tag ${t.priority === 'high' ? 'orange' : ''}`}>{t.priority}</span>
              <span className={`tag ${t.status === 'done' ? 'green' : 'purple'}`}>{columns.find(c => c.status === t.status)?.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tasks;