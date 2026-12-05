import { useState, useEffect } from "react";

import ProjectCard from "../components/ProjectCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";

import api from "../services/api";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [githubUrl, setGithubUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProjects = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/projects");
      setProjects(response.data);
    } catch {
      setError("Unable to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const onSubmitProject = async (event) => {
    event.preventDefault();

    setSubmitError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await api.post("/projects", {
        githubUrl: githubUrl.trim()
      });

      setProjects((previous) => [
        response.data,
        ...previous
      ]);

      setGithubUrl("");
      setSuccess("Project added successfully!");

    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
        "Unable to add project"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>My Projects</h1>

      <form
        className="card"
        onSubmit={onSubmitProject}
      >
        <label htmlFor="githubUrl">
          GitHub Repository URL
        </label>

        <input
          id="githubUrl"
          type="url"
          value={githubUrl}
          onChange={(event) =>
            setGithubUrl(event.target.value)
          }
          placeholder="https://github.com/owner/repo"
          required
          disabled={submitting}
        />

        <button
          className="primary-button"
          type="submit"
          disabled={submitting || loading || Boolean(error)}
        >
          {submitting ? "Adding..." : "Add Project"}
        </button>
      </form>

      {submitError && (
        <ErrorMessage message={submitError} />
      )}

      {success && (
        <p className="success-message" role="status">
          {success}
        </p>
      )}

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
          message="Add your first GitHub repository."
        />
      ) : (
        <div className="card-grid">
          {projects.map((project) => (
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

export default Projects;