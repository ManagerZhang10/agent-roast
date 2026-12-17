# Agent Roast ✷

**How often do you have to correct your coding agent?** Get a private report from Claude Code and Codex, a prompt or Skill for your next session, and a PNG you can share.

[中文说明](README.zh-CN.md) · [Download the demo](https://github.com/ManagerZhang10/agent-roast/releases/latest/download/agent-roast-demo.html) · [Releases](https://github.com/ManagerZhang10/agent-roast/releases)

![Synthetic month showing 75 possible corrections across 475 follow-ups, by reason and agent](docs/demo.png)

## Try it in one command

With Node.js 22+ and npm, run this in a scratch directory. Open `roast.html` in your browser.

```sh
npx -y github:ManagerZhang10/agent-roast#v0.2.0 --html roast.html
```

Want to see it before it reads your logs? Add `--demo`. The [sample HTML](docs/demo.html) uses a synthetic month. Click **Save share card** for a PNG with totals and a short verdict. The share card leaves out messages, project names, file paths, session IDs and activity hours.

**No API key, model calls, tracking or runtime dependencies.** The initial package download uses the network. All analysis runs locally. For a fully offline run, download the source once and use `node cli.mjs`.

## Give your agent one thing to do differently

1. Pick a habit. The report looks for eight patterns including task switching, duplicate submissions, returning to answered questions, status checks, scope reminders, retries, vague feedback and requests for simpler answers. Expand a habit for an example and a seven-day check. Options without a match are marked **Preventive**.
2. Pick **Quiet** to apply the rules silently or **Nudge** for one reminder per issue. Copy the prompt or download a ZIP and review `agent-roast-coach/SKILL.md` before installing it yourself. These exports contain instructions only. They leave out your counts and conversations.
3. For context, expand **Ask your agent to review a conversation**. Explore freely, test selected hypotheses or focus on late requirements, lost context, decision ownership, evidence of completion or what worked. Paste the review prompt into the conversation of your choice. The report never contacts a model or changes your settings. Your chosen agent handles the text you paste.

For example, when you say a fix still fails, the agent can turn the failing case into a test and report the result after the next change. A week later, check whether your retries include retests.

## What you get

- A correction rate for each tool with the numerator and denominator. A new prompt in a new session never counts as a correction.
- Five signals. The tool checks for an unresolved problem, a change outside the request, a misunderstanding, an explicit retry and an immediately repeated instruction. It suggests a project rule based on the most frequent signal.
- A local-hour chart and anonymous session numbers for the five sessions with the most matches. Expand the last section for the calculation and skipped records.
- A self-contained HTML file, terminal summary or JSON for your own comparisons.

## Run from source

```sh
git clone https://github.com/ManagerZhang10/agent-roast.git
cd agent-roast
node cli.mjs --demo --html example.html
node cli.mjs --days 30 --html month.html
node cli.mjs --days 7 --prompt
node cli.mjs --days 7 --json
node cli.mjs --days 7 --zh --html week.html
npm test
```

The default window is the previous 7 × 24 hours. `--days` accepts 1–3660. `--html` refuses to replace an existing file unless you pass `--force`. `--prompt` prints up to two rules with the most matches, with no prompt on an empty history. `--zh` changes the report and prompt language. English and Chinese detection are always enabled.

### Where the numbers come from

| Measure | Calculation |
| --- | --- |
| Follow-ups | Human prompts after the first eligible prompt per JSONL file inside the window. |
| Flags | At most one per follow-up. [Phrase rules](src/roast.mjs) inspect the first 350 characters before a quoted or fenced block. Repeated prompts use a normalized digest and a minimum length of 12. |
| Returning after other tasks | Count gaps of 5–120 minutes with messages in three or more distinct other sessions in between. This cannot measure open windows or inattention. |
| Repeated questions | Match the normalized wording of short questions in the previous 12 prompts in the same session, 1 min to 24 hours apart. Require a final text reply of 24+ characters. Try to exclude verification, status and uncertain replies. This can miss paraphrases and cannot tell if the answer was adequate. Adjacent resubmissions without a final text reply are counted separately and could be client retries. |
| Prompt activity | Join consecutive prompts in a session up to five minutes apart, then add one minute at the tail. Merge overlapping intervals across all sessions. |
| Response window | Use recorded completion events within an hour, cut off at the next prompt. Merge overlaps. Coverage appears under the report. |

Both time estimates can overlap. A response window can include user decisions, tool calls or idle time. Avoid adding these clocks together or treating a flag as lost time. Quoted errors, deliberate repeats, different task mixes, missing events and language coverage affect the numbers. Use a change in your own rate as a reason to investigate.

### Local data

The CLI streams `$CODEX_HOME/sessions` and `$CLAUDE_CONFIG_DIR/projects`, defaulting to `~/.codex/sessions` and `~/.claude/projects`. Set `--codex DIR` or `--claude DIR` to specify log roots, or `--home DIR` to isolate both. Only use trusted local directories. Nested symlink entries, recognized sidechains, automation and tool receipts are skipped. A log is one session, so copied transcripts can double-count. Invalid JSON and lines above 2 MiB are skipped and counted. An empty history yields an undefined rate shown as **—**.

Reports contain aggregate activity and anonymous counts. Review them before sharing. Please use invented fixtures in issues and pull requests. A small new phrase with both a positive example and a lookalike that should pass is especially useful.

Also built for local agent workflows: [Skill Doctor](https://github.com/ManagerZhang10/skill-doctor) finds collisions and redundant skill instructions.

[MIT](LICENSE)
