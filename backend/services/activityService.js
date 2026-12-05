import Activity from "../models/Activity.js";

import {
  getCommits,
  getIssues,
  getPullRequests
} from "./githubService.js";

export const syncProjectActivity = async (project) => {
  const { owner, repo, branch } = project;

  const [commits, issues, pullRequests] =
    await Promise.all([
      getCommits(owner, repo, branch),
      getIssues(owner, repo),
      getPullRequests(owner, repo)
    ]);

  const commitActivities = commits.map((commit) => ({
    projectId: project._id,
    externalId: commit.sha,
    type: "commit",
    title: commit.commit.message,
    author:
      commit.author?.login ||
      commit.commit.author?.name ||
      "Unknown",
    occurredAt:
      commit.commit.committer?.date ||
      commit.commit.author?.date,
    sourceUrl: commit.html_url
  }));

  const issueActivities = issues
    .filter((issue) => !issue.pull_request)
    .map((issue) => ({
      projectId: project._id,
      externalId: String(issue.id),
      type: "issue",
      title: issue.title,
      author: issue.user?.login || "Unknown",
      occurredAt: issue.updated_at,
      sourceUrl: issue.html_url,
      metadata: {
        number: issue.number,
        state: issue.state
      }
    }));

  const pullActivities = pullRequests.map((pr) => ({
    projectId: project._id,
    externalId: String(pr.id),
    type: "pull_request",
    title: pr.title,
    author: pr.user?.login || "Unknown",
    occurredAt: pr.updated_at,
    sourceUrl: pr.html_url,
    metadata: {
      number: pr.number,
      state: pr.state,
      merged: Boolean(pr.merged_at)
    }
  }));

  const activities = [
    ...commitActivities,
    ...issueActivities,
    ...pullActivities
  ];

  if (activities.length > 0) {
    await Activity.bulkWrite(
      activities.map((activity) => ({
        updateOne: {
          filter: {
            projectId: activity.projectId,
            type: activity.type,
            externalId: activity.externalId
          },
          update: {
            $set: activity
          },
          upsert: true
        }
      }))
    );
  }

  project.lastSyncedAt = new Date();

  await project.save();

  return {
    imported: activities.length
  };
};