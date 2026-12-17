# Agent Roast · 你有多常在纠正 AI？

[English](README.md) · [下载演示报告](https://github.com/ManagerZhang10/agent-roast/releases/latest/download/agent-roast-demo.html)

输入一条命令，从 Claude Code 和 Codex 的本机会话里找出“还是不行”“我只让你改这里”“再试一次”等信号。报告会给出一条适合写进 AGENTS.md 的建议，你也可以把统计结果存成分享卡。

![合成演示数据](docs/demo.png)

## 快速体验

装好 Node.js 22 或更新版本，在一个临时目录运行下面的命令，打开生成的 `roast.html`。

```sh
npx -y github:ManagerZhang10/agent-roast#v0.1.0 --zh --html roast.html
```

想先看效果就加 `--demo`，仅使用合成样例。首次下载工具需要联网。运行时只用 Node 内置模块，在本地分析，不调用模型、不上传会话。分享卡只显示汇总数字和简短点评。

## 更多用法

```sh
git clone https://github.com/ManagerZhang10/agent-roast.git
cd agent-roast
node cli.mjs --demo --zh --html demo.html
node cli.mjs --days 30 --zh --html month.html
node cli.mjs --days 7 --json
npm test
```

默认回看最近 7 × 24 小时。`--days` 可设为 1 到 3660。已有的 HTML 文件需要显式加 `--force` 才会被覆盖。`--zh` 只切换报告语言，识别规则始终支持中英文。

## 怎样理解报告

- **纠正率**按命中条数除以后续消息数计算。每个日志文件在窗口内的第一条有效消息不进分母。每条最多算一次，按仍未解决、偏离范围、误解、重做、相邻重复的顺序匹配。短语检查取开头至多 350 个字符。相邻重复按归一化后的摘要匹配，最短 12 个字符。
- **互动时长**把同一会话内相距不超过五分钟的提示连起来，末尾补一分钟，再跨会话合并重叠时段。
- **响应时长**需要一小时内有结束记录，最晚截到下一次用户发言，跨会话去重。展开报告可以看到覆盖轮数。两种时长可能重叠，不能相加。命中条数无法直接换算成浪费时间。
- **局限**包括对话中引用的报错、主动重复测试、任务难度不同，以及识别规则覆盖不足。比较两个助手时请同时看分母。

默认读取 `~/.codex/sessions`、`~/.claude/projects`，支持 `CODEX_HOME` 和 `CLAUDE_CONFIG_DIR`。也可用 `--home DIR` 隔离两个根目录，或用 `--codex DIR`、`--claude DIR` 指向具体日志目录。工具逐行读取，跳过已识别的子任务、工具回执和大于 2 MiB 的行。复制的日志可能重复计数。报告不含原文和真实会话 ID，仍建议分享前检查汇总信息。

欢迎用虚构的中英文例子补充[纠正规则](src/roast.mjs)，提交时请附一条应命中和一条不应命中的测试。另一个配套工具 [Skill Doctor](https://github.com/ManagerZhang10/skill-doctor) 用来查找重名技能和重复文档。

[MIT 许可证](LICENSE)
