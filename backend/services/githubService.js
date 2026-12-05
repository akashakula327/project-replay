const BASE_URL = "https://api.github.com";

export const githubRequest = async (path) => {
  const headers = {
    Accept: "application/vnd.github+json"
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization =
      `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const response = await fetch(
    `${BASE_URL}${path}`,
    {
      headers,
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!response.ok) {
    const error = new Error(
      `GitHub request failed: ${response.status}`
    );

    error.status =
      response.status === 404 ? 404 :
      response.status === 403 ||
      response.status === 429 ? 429 : 502;

    throw error;
  }

  return response.json();
};

export const getRepository = (owner, repo) => {
  return githubRequest(`/repos/${owner}/${repo}`);
};

export const getCommits = (
  owner,
  repo,
  branch
) => {
  const query = new URLSearchParams({
    per_page: "20",
    sha: branch
  });

  return githubRequest(
    `/repos/${owner}/${repo}/commits?${query}`
  );
};

export const getIssues = (owner, repo) => {
  return githubRequest(
    `/repos/${owner}/${repo}/issues?state=open&per_page=30`
  );
};

export const getPullRequests = (owner, repo) => {
  return githubRequest(
    `/repos/${owner}/${repo}/pulls?state=all&per_page=30`
  );
};