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

const router = express.Router();

router.get("/", getProjects);
router.post("/", createProject);
router.get("/:id", getProjectById);

router.post("/:id/sync", syncActivity);
router.get("/:id/activity", getActivity);

export default router;



