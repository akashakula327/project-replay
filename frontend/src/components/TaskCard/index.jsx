import {
  Circle,
  CircleDot,
  CheckCircle,
  Calendar,
  Trash2,
} from "lucide-react";

import "./index.css";

const TaskCard = ({
  task,
  onStatusChange,
  onDelete,
}) => {
  const {
    _id,
    title,
    description,
    status,
    priority,
    dueDate,
  } = task;

  const statusIcons = {
    todo: Circle,
    in_progress: CircleDot,
    done: CheckCircle,
  };

  const StatusIcon = statusIcons[status] || Circle;

  return (
    <article className="task-card">

      <div className="task-card-header">

        <StatusIcon
          size={22}
          className={`task-icon task-icon-${status}`}
        />

        <span
          className={`task-priority priority-${priority}`}
        >
          {priority} priority
        </span>

      </div>

      <h3
        className={
          status === "done"
            ? "task-title task-completed"
            : "task-title"
        }
      >
        {title}
      </h3>

      <p className="task-description">
        {description || "No description available"}
      </p>

      {dueDate && (
        <div className="task-due-date">
          <Calendar size={15} />

          <span>
            Due: {new Date(dueDate).toLocaleDateString()}
          </span>
        </div>
      )}

      <div className="task-card-footer">

        <select
          className="task-status-select"
          aria-label={`Status of ${title}`}
          value={status}
          disabled={!onStatusChange}
          onChange={(event) =>
            onStatusChange?.(_id, event.target.value)
          }
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Completed</option>
        </select>

        {onDelete && (
          <button
            type="button"
            className="task-delete-button"
            aria-label={`Delete ${title}`}
            onClick={() => onDelete(_id)}
          >
            <Trash2 size={17} />
          </button>
        )}

      </div>

    </article>
  );
};

export default TaskCard;