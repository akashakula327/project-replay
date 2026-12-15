import { after, test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const server = await createServer({
  cacheDir: "node_modules/.vite-test",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true }
});
after(() => server.close());

async function render(name, props) {
  const component = await server.ssrLoadModule("/src/components/" + name + "/index.jsx");
  return renderToStaticMarkup(
    createElement(MemoryRouter, null, createElement(component.default, props))
  );
}

test("project progress excludes other projects and links to details", async () => {
  const html = await render("ProjectCard", {
    project: { _id: "demo", name: "Demo" },
    tasks: [
      { projectId: "demo", status: "done" },
      { projectId: "demo", status: "todo" },
      { projectId: "other", status: "done" }
    ]
  });
  assert.match(html, /href="\/projects\/demo"/);
  assert.match(html, /1\/2 tasks/);
  assert.match(html, /width:50%/);
});

test("empty projects display zero progress", async () => {
  const html = await render("ProjectCard", { project: { _id: "empty", name: "Empty" } });
  assert.match(html, /width:0%/);
});

test("sidebar renders the workspace and navigation targets", async () => {
  const html = await render("Sidebar", { name: "Sample workspace" });
  assert.match(html, /Sample workspace/);
  for (const path of ["dashboard", "projects", "tasks", "sessions", "replay", "activity", "reports", "settings"]) {
    assert.ok(html.includes('href="/' + path + '"'), path);
  }
});
