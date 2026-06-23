const WEAK_PATTERNS = [
  /\bnit\b/i,
  /looks good/i,
  /consider renaming/i,
  /style/i,
  /minor/i,
  /maybe/i,
];

const ACTION_PATTERNS = [
  /\bthrow\b/i,
  /\bnull\b/i,
  /\bundefined\b/i,
  /\bguard\b/i,
  /\bsecurity\b/i,
  /\bleak\b/i,
  /\bsecret\b/i,
  /\brace\b/i,
  /\bfail\b/i,
  /\bcrash\b/i,
  /\binjection\b/i,
  /\bvalidate\b/i,
  /\bmissing\b/i,
];

export function filterReviewComments(comments, options = {}) {
  const minActionability = options.minActionability ?? 0.55;
  const seen = new Map();
  const duplicateGroupsByKey = new Map();
  const actionable = [];
  const suppressed = [];

  for (const comment of comments.map(normalizeComment)) {
    const key = normalizeBody(comment.body);
    if (seen.has(key)) {
      const first = seen.get(key);
      const group = duplicateGroupsByKey.get(key) ?? [first];
      group.push(comment);
      duplicateGroupsByKey.set(key, group);
      suppressed.push({ ...comment, reason: "duplicate", score: scoreComment(comment.body) });
      continue;
    }
    seen.set(key, comment);

    const score = scoreComment(comment.body);
    if (score >= minActionability) {
      actionable.push({ ...comment, score });
    } else {
      suppressed.push({ ...comment, reason: "low-actionability", score });
    }
  }

  actionable.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path) || a.line - b.line);

  return {
    summary: {
      total: comments.length,
      actionable: actionable.length,
      suppressed: suppressed.length,
      duplicateGroups: duplicateGroupsByKey.size,
    },
    actionable,
    suppressed,
    duplicateGroups: [...duplicateGroupsByKey.values()],
  };
}

export function scoreComment(body) {
  const text = String(body ?? "");
  let score = 0.2;

  for (const pattern of ACTION_PATTERNS) {
    if (pattern.test(text)) score += 0.12;
  }

  if (/\b(add|remove|replace|change|check|use|return|fail|block|escape)\b/i.test(text)) {
    score += 0.12;
  }
  if (/[:;]|\bbecause\b|\bwhen\b|\bif\b/i.test(text)) {
    score += 0.08;
  }
  if (text.length > 90) score += 0.08;

  for (const pattern of WEAK_PATTERNS) {
    if (pattern.test(text)) score -= 0.16;
  }

  return Math.max(0, Math.min(1, Number(score.toFixed(2))));
}

function normalizeComment(comment) {
  return {
    path: comment.path ?? comment.file ?? comment.filename ?? "unknown",
    line: Number(comment.line ?? comment.position ?? comment.start_line ?? 0),
    body: String(comment.body ?? comment.comment ?? ""),
    author: comment.author ?? comment.user?.login ?? "",
  };
}

function normalizeBody(body) {
  return String(body)
    .toLowerCase()
    .replace(/[`"'.,:;!?()[\]{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function renderMarkdown(report) {
  const lines = [
    "# Pull Request Review Noise Filter Report",
    "",
    `Total comments: ${report.summary.total}`,
    `Actionable comments: ${report.summary.actionable}`,
    `Suppressed comments: ${report.summary.suppressed}`,
    `Duplicate groups: ${report.summary.duplicateGroups}`,
    "",
    "## Actionable Queue",
    "",
  ];

  if (report.actionable.length === 0) {
    lines.push("No comments cleared the actionability threshold.", "");
  } else {
    for (const comment of report.actionable) {
      lines.push(`- ${comment.path}:${comment.line} (score ${comment.score})`, `  - ${comment.body}`);
    }
  }

  return `${lines.join("\n")}\n`;
}
