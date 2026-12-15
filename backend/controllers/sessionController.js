import Session from "../models/Session.js";
import Project from "../models/Project.js";

export const startSession = async (req, res) => {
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

  const active = await Session.findOne({
    projectId,
    status: "active"
  });

  if (active) {
    return res.status(409).json({
      message: "A session is already active",
      session: active
    });
  }

  try {
    const session = await Session.create({
      projectId,
      title: req.body.title || "Work session"
    });

    res.status(201).json(session);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A session is already active"
      });
    }

    throw error;
  }
};

export const endSession = async (req, res) => {
  const sessionId = req.params.sessionId || req.params.id;

  const {
    completed = [],
    blockers = [],
    nextSteps = [],
    notes = "",
    title = ""
  } = req.body;

  const validList = (items) =>
    Array.isArray(items) &&
    items.length <= 50 &&
    items.every(
      (item) =>
        typeof item === "string" &&
        item.length <= 2000
    );

  if (
    ![completed, blockers, nextSteps].every(validList) ||
    typeof notes !== "string" ||
    notes.length > 10000
  ) {
    return res.status(400).json({
      message: "Invalid session information"
    });
  }

  const session = await Session.findOneAndUpdate(
    {
      _id: sessionId,
      status: "active"
    },

    {
      $set: {
        completed,
        blockers,
        nextSteps,
        notes,
        title: title || undefined,
        status: "completed",
        endedAt: new Date()
      }
    },

    {
      new: true,
      runValidators: true
    }
  );

  if (!session) {
    return res.status(404).json({
      message: "Active session not found"
    });
  }

  res.json(session);
};

export const getSessions = async (req, res) => {
  const projectId = req.params.id;
  const query = {};

  if (projectId && projectId !== 'undefined') {
    query.projectId = projectId;
  }

  const sessions = await Session.find(query)
    .sort({ startedAt: -1 })
    .limit(50);

  res.json(sessions);
};