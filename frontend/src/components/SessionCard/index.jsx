import {
  History,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

import "./index.css";

const SessionCard = ({ session }) => {
  const {
    startedAt,
    endedAt,
    status,
    completed = [],
    blockers = [],
    nextSteps = [],
    notes,
  } = session;

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleString()
      : "Not recorded";
  };

  const getDuration = () => {
    if (!startedAt || !endedAt) {
      return "Ongoing";
    }

    const start = new Date(startedAt);
    const end = new Date(endedAt);

    const minutes = Math.max(
      0,
      Math.floor((end - start) / 60000)
    );

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  };

  return (
    <article className="session-card">

      <div className="session-header">

        <div className="session-icon">
          <History size={24} />
        </div>

        <div className="session-heading">
          <h3>Development Session</h3>
          <p>{formatDate(startedAt)}</p>
        </div>

        <span
          className={`session-status session-${status}`}
        >
          {status === "completed"
            ? "Completed"
            : "Active"}
        </span>

      </div>

      <div className="session-duration">
        <Clock size={16} />
        <span>{getDuration()}</span>
      </div>

      <p className="session-end-time">
        Ended: {formatDate(endedAt)}
      </p>

      <div className="session-section">

        <h4 className="session-completed-heading">
          Completed Work
        </h4>

        {completed.length === 0 ? (
          <p className="session-empty">
            No completed work recorded.
          </p>
        ) : (
          completed.map((item, index) => (
            <div className="session-item" key={index}>
              <CheckCircle size={16} color="#22c55e" />
              <span>{item}</span>
            </div>
          ))
        )}

      </div>

      <div className="session-section">

        <h4 className="session-blockers-heading">
          Blockers
        </h4>

        {blockers.length === 0 ? (
          <p className="session-empty">
            No blockers recorded.
          </p>
        ) : (
          blockers.map((item, index) => (
            <div className="session-item" key={index}>
              <AlertCircle size={16} color="#f59e0b" />
              <span>{item}</span>
            </div>
          ))
        )}

      </div>

      <div className="session-section">

        <h4 className="session-next-heading">
          Next Steps
        </h4>

        {nextSteps.length === 0 ? (
          <p className="session-empty">
            No next steps recorded.
          </p>
        ) : (
          nextSteps.map((item, index) => (
            <div className="session-item" key={index}>
              <ArrowRight size={16} color="#818cf8" />
              <span>{item}</span>
            </div>
          ))
        )}

      </div>

      {notes && (
        <div className="session-notes">
          <h4>Additional Notes</h4>
          <p>{notes}</p>
        </div>
      )}

    </article>
  );
};

export default SessionCard;