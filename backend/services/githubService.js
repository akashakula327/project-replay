const BASE_URL = "https://api.github.com";
const DEFAULT_PER_PAGE = 30;
const MAX_PARALLEL_REQUESTS = 3;
const BASE_TIMEOUT = 10000;
const MAX_RETRIES = 5;

/**
 * Creates a timeout signal that aborts after the specified duration.
 * @param {number} ms - Timeout in milliseconds
 * @returns {AbortSignal}
 */
const createTimeoutSignal = (ms = BASE_TIMEOUT) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, clearTimeout: () => clearTimeout(timeoutId) };
};

/**
 * Calculates retry delay with exponential backoff and jitter.
 * @param {number} attempt - Current retry attempt (0-indexed)
 * @param {number} baseDelay - Base delay in milliseconds
 * @returns {number} Delay in milliseconds
 */
const calculateRetryDelay = (attempt, baseDelay = 1000) => {
  const delay = baseDelay * Math.pow(2, attempt);
  const jitter = Math.random() * 1000;
  return Math.min(delay + jitter, 30000);
};

/**
 * Extracts rate limit reset time from GitHub response headers.
 * @param {import('node:http').IncomingMessage} response - HTTP response
 * @returns {{reset: number | null, remaining: number | null}} Rate limit info
 */
const extractRateLimitInfo = (response) => {
  const reset = response.headers.get("x-ratelimit-reset")
    ? parseInt(response.headers.get("x-ratelimit-reset"), 10)
    : null;
  const remaining = response.headers.get("x-ratelimit-remaining")
    ? parseInt(response.headers.get("x-ratelimit-remaining"), 10)
    : null;
  return { reset, remaining };
};

/**
 * Makes a request to the GitHub API with retry logic, rate limit handling,
 * and pagination support.
 * @param {string} path - API path
 * @param {object} options - Request options
 * @param {number} options.retryCount - Current retry attempt (internal)
 * @returns {Promise<any>} Parsed JSON response
 */
export const githubRequest = async (path, options = {}) => {
  const {
    retryCount = 0,
    perPage = DEFAULT_PER_PAGE,
    signal
  } = options;

  if (retryCount >= MAX_RETRIES) {
    throw new Error(`Max retries (${MAX_RETRIES}) exceeded for ${path}`);
  }

  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const timeoutSignal = createTimeoutSignal(BASE_TIMEOUT);
  const AbortSignal = signal || timeoutSignal.signal;

  const response = await fetch(`${BASE_URL}${path}`, {
    headers,
    signal: AbortSignal,
  });

  const rateLimitInfo = extractRateLimitInfo(response);

  // Handle rate limiting
  if (rateLimitInfo.remaining === 0 && rateLimitInfo.reset) {
    const resetTime = new Date(rateLimitInfo.reset * 1000);
    const now = new Date();
    const waitMs = Math.max(0, resetTime - now + 1000); // +1s buffer
    if (waitMs > 0) {
      await new Promise(resolve => setTimeout(resolve, waitMs));
      // Retry after rate limit reset
      return githubRequest(path, { ...options, retryCount: retryCount + 1 });
    }
  }

  if (!response.ok) {
    const status = response.status;

    // Rate limit error - wait and retry
    if (status === 429) {
      const resetHeader = response.headers.get("x-ratelimit-reset");
      const retryAfter = response.headers.get("retry-after");

      let waitMs;
      if (resetHeader) {
        waitMs = (parseInt(resetHeader, 10) * 1000) - Date.now() + 1000;
      } else if (retryAfter) {
        waitMs = parseInt(retryAfter, 10) * 1000;
      } else {
        waitMs = calculateRetryDelay(retryCount);
      }

      await new Promise(resolve => setTimeout(resolve, waitMs));
      return githubRequest(path, { ...options, retryCount: retryCount + 1 });
    }

    // Not found or other errors
    const error = new Error(
      `GitHub request failed: ${status}`
    );

    error.status =
      status === 404 ? 404 :
      status === 403 ? 403 :
      status === 429 ? 429 : 502;

    throw error;
  }

  return response.json();
};

/**
 * Gets all commits for a repository, following pagination links.
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {string} [branch] - Branch to filter by
 * @returns {Promise<Array>} All commits
 */
export const getCommits = async (owner, repo, branch) => {
  const commits = [];
  let page = 1;

  while (true) {
    const data = await githubRequest(
      `/repos/${owner}/${repo}/commits?per_page=${DEFAULT_PER_PAGE}&page=${page}${
        branch ? `&sha=${branch}` : ""
      }`
    );

    if (data.length === 0) break;

    commits.push(...data);

    // Check Link header for next page
    // In a real implementation, parse the Link header
    // For now, assume we've got all pages if we got less than perPage
    if (data.length < DEFAULT_PER_PAGE) break;

    page++;
  }

  return commits;
};

/**
 * Gets all open issues for a repository, following pagination.
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {object} [options] - Additional options
 * @param {string} [options.state] - Issue state (open, closed, all)
 * @returns {Promise<Array>} All issues
 */
export const getIssues = async (owner, repo, options = {}) => {
  const { state = "open" } = options;
  const issues = [];
  let page = 1;

  while (true) {
    const data = await githubRequest(
      `/repos/${owner}/${repo}/issues?state=${state}&per_page=${DEFAULT_PER_PAGE}&page=${page}`
    );

    if (data.length === 0) break;

    issues.push(...data);

    if (data.length < DEFAULT_PER_PAGE) break;

    page++;
  }

  return issues;
};

/**
 * Gets all pull requests for a repository, following pagination.
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {object} [options] - Additional options
 * @param {string} [options.state] - PR state (open, closed, merged, all)
 * @returns {Promise<Array>} All pull requests
 */
export const getPullRequests = async (owner, repo, options = {}) => {
  const { state = "all" } = options;
  const prs = [];
  let page = 1;

  while (true) {
    const data = await githubRequest(
      `/repos/${owner}/${repo}/pulls?state=${state}&per_page=${DEFAULT_PER_PAGE}&page=${page}`
    );

    if (data.length === 0) break;

    prs.push(...data);

    if (data.length < DEFAULT_PER_PAGE) break;

    page++;
  }

  return prs;
};

/**
 * Synchronizes project activity from GitHub with enhanced reliability.
 * @param {object} project - Project object with owner, repo, branch
 * @returns {Promise<object>} Synchronization result
 */
export const syncProjectActivity = async (project) => {
  const { owner, repo, branch } = project;

  // Rate-limited parallel execution - process one source at a time
  // to avoid hitting GitHub rate limits
  const [commits, issues, pullRequests] = await runWithRateLimit([
    () => getCommits(owner, repo, branch),
    () => getIssues(owner, repo, { state: "open" }),
    () => getPullRequests(owner, repo, { state: "all" }),
  ]);

  const commitActivities = commits.map((commit) => ({
    projectId: project._id,
    externalId: commit.sha,
    type: "commit",
    title: commit.commit?.message || commit.message || "Unknown commit",
    author:
      commit.author?.login ||
      commit.commit?.author?.name ||
      "Unknown",
    occurredAt:
      commit.commit?.committer?.date ||
      commit.commit?.author?.date,
    sourceUrl: commit.html_url,
    metadata: {
      filename: commit.filename,
      additions: commit.additions,
      deletions: commit.deletions,
    }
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
        state: issue.state,
        labels: issue.labels?.map(l => l.name) || [],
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
      merged: Boolean(pr.merged_at),
      draft: Boolean(pr.draft),
      changedFiles: pr.changed_files,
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
    imported: activities.length,
    syncStatus: "completed",
    lastSynced: new Date()
  };
};

/**
 * Runs multiple GitHub API calls with rate-limit-aware sequencing.
 * Calls are made sequentially with small delays between them to avoid
 * hitting rate limits simultaneously.
 * @param {Array<Function>} calls - Array of async functions returning data
 * @param {number} delayMs - Delay between calls in milliseconds
 * @returns {Promise<Array>} Results in the same order as input calls
 */
const runWithRateLimit = async (calls, delayMs = 200) => {
  const results = [];

  for (let i = 0; i < calls.length; i++) {
    const result = await calls[i]();
    results.push(result);

    // Small delay between calls to respect rate limits
    if (i < calls.length - 1) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  return results;
};

export const getRepository = (owner, repo) => {
  return githubRequest(`/repos/${owner}/${repo}`);
};

export default { githubRequest, getCommits, getIssues, getPullRequests, syncProjectActivity };