import express from "express";

import {
  createProject,
  getProjects,
  getProjectById
} from "../controllers/projectController.js";

import {
  syncActivity,
  getActivity
} from "../controllers/githubController.js";

import {
  getReplay
} from "../controllers/replayController.js";

import {
  exportContext
} from "../controllers/reportController.js";

import {
  startSession,
  endSession,
  getSessions
} from "../controllers/sessionController.js";

import {
  createTask,
  getTasks,
  updateTask,
  deleteTask
} from "../controllers/taskController.js";

const router = express.Router();

// Global routes (must come before param routes)
router.get("/tasks", getTasks);
router.post("/tasks", createTask);
router.patch("/tasks/:taskId", updateTask);
router.delete("/tasks/:taskId", deleteTask);

router.get("/sessions", getSessions);
router.post("/sessions/start", startSession);
router.patch("/sessions/:sessionId/end", endSession);

router.get("/activity", getActivity);

// Project routes
router.get("/", getProjects);
router.post("/", createProject);
router.get("/:id", getProjectById);

router.post("/:id/sync", syncActivity);
router.get("/:id/activity", getActivity);
router.get("/:id/replay", getReplay);
router.get("/:id/context", exportContext);

// Session routes (inline to avoid mergeParams issues)
router.get("/:id/sessions", getSessions);
router.post("/:id/sessions/start", startSession);
router.patch("/:id/sessions/:sessionId/end", endSession);

// Task routes (inline to avoid mergeParams issues)
router.get("/:id/tasks", getTasks);
router.post("/:id/tasks", createTask);
router.patch("/:id/tasks/:taskId", updateTask);
router.delete("/:id/tasks/:taskId", deleteTask);

export default router;