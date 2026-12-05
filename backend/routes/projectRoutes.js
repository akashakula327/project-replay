import express from "express";

import {
  createProject,
  getProjects,
  getProjectById
} from "../controllers/projectController.js";

const router = express.Router();

router.get("/", getProjects);
router.post("/", createProject);
router.get("/:id", getProjectById);

export default router;