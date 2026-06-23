# Pull Request Review Noise Filter

Reduce noisy AI pull-request review comments into a short actionable queue.

## Why Now

AI code review tools are showing up everywhere: agentic review harnesses, deterministic plus LLM review pipelines, and coding-agent PR summaries all appear in current developer-tool trends. The pain has shifted from "can we get comments?" to "which comments deserve attention?" Reviewers lose trust when ten vague nits bury one real null crash.

This CLI scores comments for actionability, suppresses duplicates, and emits a concise Markdown or JSON report.

## Install

```bash
npm install -g pull-request-review-noise-filter
```

Or run from a clone:

```bash
npm test
node src/cli.js --input examples/comments.json
```

## Quick Start

```bash
pull-request-review-noise-filter --input comments.json
```

Fail CI when actionable comments remain:

```bash
pull-request-review-noise-filter --input comments.json --fail-on-actionable
```

Tune the threshold:

```bash
pull-request-review-noise-filter --input comments.json --min-actionability 0.65
```

## Input Format

```json
[
  {
    "path": "src/auth.ts",
    "line": 42,
    "body": "This can throw when user is null; add a guard before reading id."
  }
]
```

The parser also accepts common aliases such as `file`, `filename`, `position`, `comment`, and GitHub-style `user.login`.

## Output

- Markdown by default for PR comments and handoff notes
- JSON with `--format json` for bots and dashboards

## Roadmap

- GitHub review API importer
- SARIF output
- Team-specific phrase allowlists and denylists

## Development

```bash
npm test
npm run check
```

## License

MIT
