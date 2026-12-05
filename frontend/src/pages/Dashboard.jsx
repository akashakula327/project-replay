import { useState, useEffect } from "react";
import ProjectCard from "../components/ProjectCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";

import api from "../services/api";

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProjects = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/projects");
      setProjects(response.data);
    } catch {
      setError("Unable to load dashboard projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return (
    <div className="dashboard-page">

      <h1>Welcome back!</h1>

      <p className="muted">
        Continue where you left off.
      </p>

      {/* Dashboard Statistics */}

      <div className="card-grid">

        <div className="card">
          <p>Total projects</p>
          <h2>
            {loading || error ? "—" : projects.length}
          </h2>
        </div>

        <div className="card">
          <p>Pending tasks</p>
          <h2>0</h2>
        </div>

        <div className="card">
          <p>Work sessions</p>
          <h2>0</h2>
        </div>

      </div>

      {/* Recent Projects */}

      <h2>Recent Projects</h2>

      {loading ? (
        <LoadingSpinner message="Loading projects..." />
      ) : error ? (
        <ErrorMessage
          message={error}
          onRetry={loadProjects}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          message="Add a GitHub repository to get started."
        />
      ) : (
        <div className="card-grid">

          {projects.slice(0, 3).map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
            />
          ))}

        </div>
      )}

    </div>
  );
};

export default Dashboard;