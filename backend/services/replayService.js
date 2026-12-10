import Project from "../models/Project.js";
import Session from "../models/Session.js";
import Task from "../models/Task.js";
import Activity from "../models/Activity.js";

export const chooseNextAction = ({
  activeSession,
  previousSession,
  pendingTasks,
  recentActivity
}) => {
  if (activeSession) {
    return "Continue your active work session.";
  }

  if (previousSession?.blockers?.length > 0) {
    return (
      "Review the previously recorded blocker: " +
      previousSession.blockers[0]
    );
  }

  const highPriorityTask = pendingTasks.find(
    (task) => task.priority === "high"
  );

  if (highPriorityTask) {
    return `Review task: ${highPriorityTask.title}`;
  }

  if (previousSession?.nextSteps?.length > 0) {
    return previousSession.nextSteps[0];
  }

  if (pendingTasks.length > 0) {
    return pendingTasks[0].title;
  }

  if (recentActivity.length > 0) {
    return "Review recent repository activity.";
  }

  return "Create a task and start a new work session.";
};

export const generateReplay = async (projectId) => {
  const project = await Project.findById(projectId);

  if (!project) {
    const error = new Error("Project not found");
    error.status = 404;
    throw error;
  }

  const [
    previousSession,
    activeSession,
    pendingTasks
  ] = await Promise.all([
    Session.findOne({
      projectId,
      status: "completed"
    }).sort({ endedAt: -1 }),

    Session.findOne({
      projectId,
      status: "active"
    }),

    Task.find({
      projectId,
      status: { $ne: "done" }
    }).sort({ createdAt: 1 })
  ]);

  const activityFilter = { projectId };

  if (previousSession?.endedAt) {
    activityFilter.occurredAt = {
      $gt: previousSession.endedAt
    };
  }

  const recentActivity = await Activity.find(
    activityFilter
  )
    .sort({ occurredAt: -1 })
    .limit(30);

  const suggestedNextAction = chooseNextAction({
    activeSession,
    previousSession,
    pendingTasks,
    recentActivity
  });

  return {
    project: {
      id: project._id,
      name: project.name,
      branch: project.branch,
      githubUrl: project.githubUrl
    },

    generatedAt: new Date(),

    lastSyncedAt: project.lastSyncedAt,

    previousSession,

    activeSession,

    completedWork:
      previousSession?.completed || [],

    blockers:
      previousSession?.blockers || [],

    savedNextSteps:
      previousSession?.nextSteps || [],

    pendingTasks,

    recentActivity,

    suggestedNextAction
  };
};