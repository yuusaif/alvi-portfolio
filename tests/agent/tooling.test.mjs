import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const run = (script, ...args) => spawnSync("bash", [script, ...args], { encoding: "utf8" });
test("bootstrap records existing references without promoting old plans", () => {
  const result = run("scripts/agent-bootstrap.sh");
  assert.equal(result.status, 0, result.stderr);
  const snapshot = readFileSync(".agent-context/repo-context.md", "utf8");
  assert.match(snapshot, /historical/);
  assert.doesNotMatch(snapshot, /app\/page\.module\.css|Latest Plan/);
  const references = snapshot.split("## Existing references\n\n")[1].split("\n\n")[0];
  for (const match of references.matchAll(/`([^`]+)`/g)) assert.ok(existsSync(match[1]), match[1]);
});
test("lookup handles punctuation literally and finds source files", () => {
  const punctuation = run("scripts/agent-lookup.sh", "[");
  assert.equal(punctuation.status, 0, punctuation.stderr);
  assert.doesNotMatch(punctuation.stderr, /regex parse error/);
  const code = run("scripts/agent-lookup.sh", "use-graph");
  assert.equal(code.status, 0, code.stderr);
  assert.match(code.stdout, /features\/constellation/);
});
test("lookup distinguishes empty queries from no results", () => {
  assert.notEqual(run("scripts/agent-lookup.sh").status, 0);
  const missing = run("scripts/agent-lookup.sh", randomUUID());
  assert.equal(missing.status, 0, missing.stderr);
  assert.match(missing.stdout, /No matches found/);
});
