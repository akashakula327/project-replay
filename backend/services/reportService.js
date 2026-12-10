import { generateReplay } from "./replayService.js";

const formatList = (items) => {
  if (!items || items.length === 0) {
    return "- None recorded";
  }

  return items.map((item) => `- ${item}`).join("\n");
};

export const generateContext = async (projectId) => {
  const replay = await generateReplay(projectId);

  return [
    `# ${replay.project.name} — Project Context`,

    "## Repository",
    replay.project.githubUrl,

    "## Branch",
    replay.project.branch,

    "## Completed Work",
    formatList(replay.completedWork),

    "## Pending Tasks",
    formatList(
      replay.pendingTasks.map(
        (task) => task.title
      )
    ),

    "## Previously Recorded Blockers",
    formatList(replay.blockers),

    "## Recent Repository Activity",
    formatList(
      replay.recentActivity.map(
        (activity) =>
          `${activity.title} (${activity.sourceUrl})`
      )
    ),

    "## Recommended Next Action",
    replay.suggestedNextAction
  ].join("\n\n");
};