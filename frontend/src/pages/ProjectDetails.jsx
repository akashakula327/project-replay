import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import ActivityTimeline from "../components/ActivityTimeline";

import api from "../services/api";

const activityFilters = [
  {
    id: "all",
    label: "All Activity"
  },
  {
    id: "commit",
    label: "Commits"
  },
  {
    id: "issue",
    label: "Issues"
  },
  {
    id: "pull_request",
    label: "Pull Requests"
  }
];

const ProjectDetails = () => {
  const { id } = useParams();

  // Project details states
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Activity states
  const [activities, setActivities] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [activityError, setActivityError] = useState("");

  const [filter, setFilter] = useState("all");

  // Fetch project details
  useEffect(() => {
    const loadProject = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          `/projects/${id}`
        );

        setProject(response.data);
      } catch {
        setError("Unable to load project");
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [id]);

  // Fetch project activities
  useEffect(() => {
    const loadActivity = async () => {
      setActivities([]);
      setActivityError("");

      try {
        const response = await api.get(
          `/projects/${id}/activity`
        );

        setActivities(response.data);
      } catch {
        setActivityError("Unable to load activity");
      }
    };

    loadActivity();
  }, [id]);

  // Synchronize GitHub activity
  const syncActivity = async () => {
    if (syncing) return;

    setSyncing(true);
    setActivityError("");

    try {
      const syncResponse = await api.post(
        `/projects/${id}/sync`
      );

      // Update last synchronized time
      setProject((previous) => ({
        ...previous,
        lastSyncedAt: syncResponse.data.lastSyncedAt
          || previous.lastSyncedAt
      }));

      // Fetch updated activity
      const response = await api.get(
        `/projects/${id}/activity`
      );

      setActivities(response.data);

    } catch (error) {
      setActivityError(
        error.response?.data?.message ||
        "Synchronization failed"
      );
    } finally {
      setSyncing(false);
    }
  };


  const filteredActivities = activities.filter(
  (activity) =>
    filter === "all" ||
    activity.type === filter
);

  // Loading state
  if (loading) {
    return (
      <LoadingSpinner message="Loading project..." />
    );
  }

  // Error state
  if (error) {
    return <ErrorMessage message={error} />;
  }

  // Empty state
  if (!project) {
    return (
      <EmptyState
        title="Project not found"
        message="The requested project is unavailable."
      />
    );
  }

  return (
    <div className="project-details-page">

      <Link to="/projects" className="back-to-projects">
        Back to Projects
      </Link>

      <h1>{project.name}</h1>

      <p className="muted">
        {project.owner}/{project.repo}
      </p>

      {/* Project Overview */}

      <div className="card">
        <h2>Project Overview</h2>

        <p>
          {project.description ||
            "No description available"}
        </p>

        <p>
          <strong>Owner:</strong> {project.owner}
        </p>

        <p>
          <strong>Repository:</strong> {project.repo}
        </p>

        <p>
          <strong>Branch:</strong> {project.branch}
        </p>

        <p>
          <strong>Last Synced:</strong>{" "}
          {project.lastSyncedAt
            ? new Date(
                project.lastSyncedAt
              ).toLocaleString()
            : "Never synchronized"}
        </p>

        <a
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
        >
          View on GitHub
        </a>
      </div>

      {/* Development Activity */}

      <section className="development-activity">

        <h2>Development Activity</h2>

        <button
          type="button"
          className="primary-button"
          onClick={syncActivity}
          disabled={syncing}
        >
          {syncing
            ? "Synchronizing..."
            : "Sync GitHub"}
        </button>
        <div className="activity-filters">
  {activityFilters.map((eachFilter) => (
    <button
      key={eachFilter.id}
      type="button"
      className={`filter-button ${
        filter === eachFilter.id ? "active-filter" : ""
      }`}
      onClick={() => setFilter(eachFilter.id)}
    >
      {eachFilter.label}
    </button>
  ))}
</div>

        {activityError && (
          <ErrorMessage message={activityError} />
        )}

        <ActivityTimeline activities={filteredActivities} />

      </section>

    </div>
  );
};

export default ProjectDetails;