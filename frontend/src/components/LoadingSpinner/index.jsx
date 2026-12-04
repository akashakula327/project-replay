import "./index.css";

const LoadingSpinner = ({
  message = "Loading, please wait...",
}) => {
  return (
    <div
      className="loading-spinner-container"
      role="status"
    >

      <div
        className="loading-spinner"
        aria-hidden="true"
      ></div>

      <p className="loading-spinner-text">
        {message}
      </p>

    </div>
  );
};

export default LoadingSpinner;