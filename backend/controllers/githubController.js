import Project from "../models/Project.js";
import Activity from "../models/Activity.js";

import {
  syncProjectActivity
} from "../services/activityService.js";

export const syncActivity = async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      message: "Project not found"
    });
  }

  const result = await syncProjectActivity(project);

  res.json({
    message: "Synchronization completed",
    ...result
  });
};

export const getActivity = async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      message: "Project not found"
    });
  }

  const activities = await Activity.find({
    projectId: project._id
  })
    .sort({ occurredAt: -1 })
    .limit(100);

  res.json(activities);
};