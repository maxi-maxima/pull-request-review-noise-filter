#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { filterReviewComments, renderMarkdown } from "./index.js";

const args = parseArgs(process.argv.slice(2));

try {
  const comments = JSON.parse(readInput(args.input));
  const report = filterReviewComments(comments, { minActionability: args.minActionability });
  if (args.format === "json") {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(renderMarkdown(report));
  }
  if (args.failOnActionable && report.actionable.length > 0) process.exitCode = 1;
} catch (error) {
  console.error(`pull-request-review-noise-filter: ${error.message}`);
  process.exitCode = 2;
}

function parseArgs(argv) {
  const parsed = {
    input: "",
    format: "markdown",
    minActionability: 0.55,
    failOnActionable: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--input") parsed.input = argv[++index] ?? "";
    else if (arg === "--format") parsed.format = argv[++index] ?? "markdown";
    else if (arg === "--min-actionability") parsed.minActionability = Number(argv[++index] ?? "0.55");
    else if (arg === "--fail-on-actionable") parsed.failOnActionable = true;
    else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }
  }
  return parsed;
}

function readInput(path) {
  if (path) return readFileSync(path, "utf8");
  return readFileSync(0, "utf8");
}

function printHelp() {
  console.log(`Pull Request Review Noise Filter

Usage:
  pull-request-review-noise-filter --input comments.json

Options:
  --input <file>              JSON array of review comments.
  --format <format>           markdown or json. Default: markdown.
  --min-actionability <num>   Minimum score from 0 to 1. Default: 0.55.
  --fail-on-actionable        Exit 1 when actionable comments remain.
`);
}
