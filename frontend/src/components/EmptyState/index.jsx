import {
  FolderOpen,
  Plus,
} from "lucide-react";

import "./index.css";

const EmptyState = ({
  title = "Nothing here yet",
  message = "No information available.",
  buttonText,
  onAction,
  icon: Icon = FolderOpen,
}) => {
  return (
    <div className="empty-state-container">

      <div className="empty-state-icon">
        <Icon size={40} />
      </div>

      <h2 className="empty-state-title">
        {title}
      </h2>

      <p className="empty-state-message">
        {message}
      </p>

      {buttonText && onAction && (
        <button
          type="button"
          className="empty-state-button"
          onClick={onAction}
        >
          <Plus size={18} />
          {buttonText}
        </button>
      )}

    </div>
  );
};

export default EmptyState;