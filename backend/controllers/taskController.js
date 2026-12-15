import Task from "../models/Task.js";
import Project from "../models/Project.js";

export const createTask = async (req, res) => {
  const projectId = req.params.id || req.body.projectId;

  if (!projectId) {
    return res.status(400).json({
      message: "Project ID is required"
    });
  }

  const project = await Project.findById(projectId);

  if (!project) {
    return res.status(404).json({
      message: "Project not found"
    });
  }

  const {
    title,
    description,
    priority,
    dueDate
  } = req.body;

  const task = await Task.create({
    projectId,
    title,
    description,
    priority,
    dueDate
  });

  res.status(201).json(task);
};

export const getTasks = async (req, res) => {
  const projectId = req.params.id;
  const query = {};

  if (projectId && projectId !== 'undefined') {
    query.projectId = projectId;
  }

  const tasks = await Task.find(query).sort({ createdAt: -1 });

  res.json(tasks);
};

export const updateTask = async (req, res) => {
  const taskId = req.params.taskId || req.params.id;

  const allowedFields = [
    "title",
    "description",
    "status",
    "priority",
    "dueDate"
  ];

  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const task = await Task.findById(taskId);

  if (!task) {
    return res.status(404).json({
      message: "Task not found"
    });
  }

  if (updates.status === "done" && task.status !== "done") {
    task.completedAt = new Date();
  } else if (
    updates.status &&
    updates.status !== "done"
  ) {
    task.completedAt = null;
  }

  Object.assign(task, updates);

  await task.save();

  res.json(task);
};

export const deleteTask = async (req, res) => {
  const taskId = req.params.taskId || req.params.id;

  const task = await Task.findByIdAndDelete(taskId);

  if (!task) {
    return res.status(404).json({
      message: "Task not found"
    });
  }

  res.status(204).end();
};