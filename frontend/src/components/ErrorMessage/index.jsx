import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import "./index.css";

const ErrorMessage = ({ message, onRetry }) => {
  return (
    <div className="error-message-container" role="alert">

      <AlertCircle
        size={25}
        className="error-message-icon"
      />

      <div className="error-message-content">

        <h3 className="error-message-title">
          Something went wrong
        </h3>

        <p className="error-message-text">
          {message || "An unexpected error occurred."}
        </p>

        {onRetry && (
          <button
            type="button"
            className="error-retry-button"
            onClick={onRetry}
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        )}

      </div>

    </div>
  );
};

export default ErrorMessage;