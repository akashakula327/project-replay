import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import ActivityTimeline from "../components/ActivityTimeline";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

const ResumeWork = () => {
  const { id } = useParams();

  const [replay, setReplay] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReplay = async () => {
      setLoading(true);
      setReplay(null);
      setError("");

      try {
        const response = await api.get(
          `/projects/${id}/replay`
        );

        setReplay(response.data);
      } catch {
        setError("Unable to generate work briefing");
      } finally {
        setLoading(false);
      }
    };

    loadReplay();
  }, [id]);

  if (loading) {
    return <LoadingSpinner message="Preparing project briefing..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!replay) {
    return <p>Preparing project briefing...</p>;
  }

  return (
    <div className="resume-work-page">
      <Link to={`/projects/${id}`} className="back-to-projects">
        Back to Project
      </Link>

      <h1>Resume {replay.project.name}</h1>

      <p className="muted">
        Branch: {replay.project.branch}
      </p>

      <p className="muted">
        Last GitHub sync:{" "}
        {replay.lastSyncedAt
          ? new Date(
              replay.lastSyncedAt
            ).toLocaleString()
          : "Not synchronized yet"}
      </p>

      <div className="panel">
        <h2>Recommended Next Action</h2>

        <p>{replay.suggestedNextAction}</p>
      </div>

      <div className="grid three">
        <section className="panel">
          <h2>Previously Completed</h2>

          {replay.completedWork.length === 0 && (
            <p className="muted">No completed work recorded.</p>
          )}

          {replay.completedWork.map((item, index) => (
            <p key={index}>✓ {item}</p>
          ))}
        </section>

        <section className="panel">
          <h2>Pending Tasks</h2>

          {replay.pendingTasks.length === 0 && (
            <p className="muted">No pending tasks.</p>
          )}

          {replay.pendingTasks.map((task) => (
            <p key={task._id}>{task.title}</p>
          ))}
        </section>

        <section className="panel">
          <h2>Previously Recorded Blockers</h2>

          {replay.blockers.length === 0 && (
            <p className="muted">No blockers recorded.</p>
          )}

          {replay.blockers.map((item, index) => (
            <p key={index}>⚠ {item}</p>
          ))}
        </section>
      </div>

      <h2>
        {replay.previousSession
          ? "Changes Since Your Last Session"
          : "Recent Repository Activity"}
      </h2>

      <ActivityTimeline
        activities={replay.recentActivity}
      />
    </div>
  );
};

export default ResumeWork;