import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../services/api";

const ProjectDetails = () => {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProject = async () => {
      setError("");
      setProject(null);

      try {
        const response = await api.get(
          `/projects/${id}`
        );

        setProject(response.data);
      } catch {
        setError("Unable to load project");
      }
    };

    loadProject();
  }, [id]);

  if (error) {
    return <p className="error">{error}</p>;
  }

  if (!project) {
    return <p>Loading project...</p>;
  }

  return (
    <div>
      <h1>{project.name}</h1>

      <p>{project.description}</p>

      <div className="card">
        <p>Owner: {project.owner}</p>
        <p>Branch: {project.branch}</p>

        <a
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
        >
          Open GitHub Repository
        </a>
      </div>
    </div>
  );
};

export default ProjectDetails;