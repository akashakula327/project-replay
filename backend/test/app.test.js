import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { parseGithubUrl } from "../utils/parseGithubUrl.js";
import { chooseNextAction } from "../services/replayService.js";

test("health endpoint works without MongoDB", async () => {
  const { body } = await request(app).get("/api/health").expect(200);
  assert.equal(body.success, true);
});

test("project collection URL reaches the list handler", async t => {
  const projects = [{ name: "demo" }];
  t.mock.method(Project, "find", () => ({ sort: () => projects }));
  await request(app).get("/api/projects").expect(200, projects);
});

test("project tasks are scoped to the requested project", async t => {
  const find = t.mock.method(Task, "find", () => ({ sort: () => [] }));
  await request(app).get("/api/projects/demo/tasks").expect(200, []);
  assert.deepEqual(find.mock.calls[0].arguments[0], { projectId: "demo" });
});

test("repository parser accepts clone URLs and rejects nested paths", () => {
  assert.deepEqual(parseGithubUrl("https://github.com/user/my-app.git"), {
    owner: "user", repo: "my-app"
  });
  assert.throws(() => parseGithubUrl("https://github.com/user/my-app/issues"));
});

test("invalid repository input is rejected before import", async () => {
  await request(app).post("/api/projects").send({ githubUrl: "invalid" }).expect(400);
});

test("tasks and sessions require a project", async () => {
  for (const path of ["/api/tasks", "/api/sessions/start"]) {
    await request(app).post(path).send({ title: "Example" }).expect(400);
  }
});

test("session completion rejects malformed notes", async () => {
  await request(app).patch("/api/sessions/example/end").send({ notes: [] }).expect(400);
});

test("replay prioritizes active work, blockers and then urgent tasks", () => {
  const work = {
    pendingTasks: [{ title: "Later" }, { title: "Fix build", priority: "high" }],
    recentActivity: []
  };
  assert.equal(chooseNextAction(work), "Review task: Fix build");
  work.previousSession = { blockers: ["Missing data"] };
  assert.match(chooseNextAction(work), /Missing data/);
  work.activeSession = {};
  assert.equal(chooseNextAction(work), "Continue your active work session.");
});
