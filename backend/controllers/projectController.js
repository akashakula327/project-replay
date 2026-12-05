import Project from "../models/Project.js";
import {
  parseGithubUrl
} from "../utils/parseGithubUrl.js";
import {
  getRepository
} from "../services/githubService.js";

 export const createProject = async (req, res) => {
  const { githubUrl } = req.body;

  if (typeof githubUrl !== "string") {
    return res.status(400).json({
      message: "GitHub URL is required"
    });
  }

  let repository;

  try {
    repository = parseGithubUrl(githubUrl);
  } catch {
    return res.status(400).json({
      message: "Enter a valid GitHub repository URL"
    });
  }

  const data = await getRepository(
    repository.owner,
    repository.repo
  );

  if (data.private) {
    return res.status(403).json({
      message: "Only public repositories are supported in this MVP"
    });
  }

  const existing = await Project.findOne({
    owner: data.owner.login,
    repo: data.name
  });

  if (existing) {
    return res.status(409).json({
      message: "Project already exists"
    });
  }

  const project = await Project.create({
    name: data.name,
    owner: data.owner.login,
    repo: data.name,
    githubUrl: data.html_url,
    description: data.description || "",
    branch: data.default_branch
  });

  res.status(201).json(project);
}; 


export const getProjects = async (req, res) => {
  const projects = await Project.find()
    .sort({ updatedAt: -1 });

  res.json(projects);
};

export const getProjectById = async (req, res) => {
  const project = await Project.findById(
    req.params.id
  );

  if (!project) {
    return res.status(404).json({
      message: "Project not found"
    });
  }

  res.json(project);
};