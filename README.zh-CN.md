# Pull Request Review Noise Filter

把嘈杂的 AI PR 审查评论压缩成一份真正可执行的队列。

## 为什么现在需要

AI 代码审查工具正在快速增长：agentic review harness、确定性规则加 LLM 的审查流水线、coding-agent PR 摘要都在开发者工具趋势里出现。痛点已经从“能不能产生评论”变成了“哪些评论值得处理”。十条模糊的 nit 淹没一条真正的 null crash，会迅速消耗审查者信任。

这个 CLI 会给评论打行动价值分，压制重复评论，并输出简洁的 Markdown 或 JSON 报告。

## 安装

```bash
npm install -g pull-request-review-noise-filter
```

或在克隆后的目录中运行：

```bash
npm test
node src/cli.js --input examples/comments.json
```

## 快速开始

```bash
pull-request-review-noise-filter --input comments.json
```

如果仍有可执行评论就让 CI 失败：

```bash
pull-request-review-noise-filter --input comments.json --fail-on-actionable
```

调整阈值：

```bash
pull-request-review-noise-filter --input comments.json --min-actionability 0.65
```

## 输入格式

```json
[
  {
    "path": "src/auth.ts",
    "line": 42,
    "body": "This can throw when user is null; add a guard before reading id."
  }
]
```

解析器也接受 `file`、`filename`、`position`、`comment`、GitHub 风格的 `user.login` 等常见字段。

## 输出

- 默认 Markdown，适合 PR 评论和交接记录
- 使用 `--format json` 输出 JSON，适合机器人和仪表盘

## 路线图

- GitHub review API 导入
- SARIF 输出
- 团队级短语 allowlist 和 denylist

## 开发

```bash
npm test
npm run check
```

## 许可证

MIT
