import {
  GitCommitHorizontal,
  GitPullRequest,
  CircleDot
} from "lucide-react";

const icons = {
  commit: GitCommitHorizontal,
  issue: CircleDot,
  pull_request: GitPullRequest
};

const ActivityTimeline = ({ activities }) => {
  if (activities.length === 0) {
    return <p>No development activity available.</p>;
  }

  return (
    <div>
      {activities.map((activity) => {
        const Icon =
          icons[activity.type] || CircleDot;

        return (
          <article
            className="panel"
            key={activity._id}
            style={{ marginBottom: "12px" }}
          >
            <Icon size={18} />

            <h3>{activity.title}</h3>

            <p className="muted">
              {activity.type} · {activity.author}
            </p>

            <p className="muted">
              {new Date(
                activity.occurredAt
              ).toLocaleString()}
            </p>

            <a
              href={activity.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              View on GitHub →
            </a>
          </article>
        );
      })}
    </div>
  );
};

export default ActivityTimeline;