import {
  GitCommitHorizontal,
  UserRound,
  Clock,
  ExternalLink,
} from "lucide-react";

import "./index.css";

const CommitCard = ({ commit }) => {
  const {
    title,
    author,
    occurredAt,
    externalId,
    sourceUrl,
  } = commit;

  const formattedDate = occurredAt
    ? new Date(occurredAt).toLocaleString()
    : "Unknown date";

  return (
    <article className="commit-card">

      <div className="commit-icon">
        <GitCommitHorizontal size={24} />
      </div>

      <div className="commit-content">

        <h3 className="commit-message">
          {title}
        </h3>

        <div className="commit-meta">

          <span>
            <UserRound size={14} />
            {author || "Unknown developer"}
          </span>

          <span>
            <Clock size={14} />
            {formattedDate}
          </span>

        </div>

        <div className="commit-footer">

          <span className="commit-sha">
            {externalId?.slice(0, 7)}
          </span>

          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="commit-link"
            >
              View Commit
              <ExternalLink size={14} />
            </a>
          )}

        </div>
      </div>

    </article>
  );
};

export default CommitCard;