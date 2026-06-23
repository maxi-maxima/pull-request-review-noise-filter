import assert from "node:assert/strict";
import { test } from "node:test";
import { filterReviewComments, renderMarkdown } from "../src/index.js";

test("keeps actionable comments and suppresses duplicate or vague review noise", () => {
  const comments = [
    { path: "src/a.ts", line: 10, body: "Nit: consider renaming this variable." },
    { path: "src/a.ts", line: 11, body: "nit consider renaming this variable" },
    {
      path: "src/auth.ts",
      line: 42,
      body: "This can throw when user is null; add a guard before reading id.",
    },
    { path: "src/b.ts", line: 1, body: "Looks good overall." },
  ];

  const report = filterReviewComments(comments, { minActionability: 0.5 });

  assert.equal(report.actionable.length, 1);
  assert.equal(report.suppressed.length, 3);
  assert.equal(report.duplicateGroups.length, 1);
  assert.equal(report.actionable[0].path, "src/auth.ts");

  const markdown = renderMarkdown(report);
  assert.match(markdown, /src\/auth\.ts:42/);
  assert.match(markdown, /Suppressed comments: 3/);
});
