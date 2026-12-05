export const parseGithubUrl = (value) => {
  const url = new URL(value);

  if (
    url.protocol !== "https:" ||
    url.hostname !== "github.com" ||
    url.username ||
    url.password ||
    url.port
  ) {
    throw new Error("Invalid GitHub repository URL");
  }

  const parts = url.pathname
    .split("/")
    .filter(Boolean);

  if (parts.length !== 2) {
    throw new Error("Enter a repository URL");
  }

  const [owner, rawRepo] = parts;

  const repo = rawRepo.replace(/\.git$/, "");

  const valid = /^[A-Za-z0-9_.-]+$/;

  if (
    !valid.test(owner) ||
    !valid.test(repo) ||
    [".", ".."].includes(owner) ||
    [".", ".."].includes(repo)
  ) {
    throw new Error("Invalid repository name");
  }

  return { owner, repo };
};