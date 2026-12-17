# Agent Roast ✷

**What should you and your agent do differently next week?** Review real collaboration signals from Claude Code and Codex locally. Save a practice sheet for yourself and a small Skill for your agent.

[Open the interactive demo](https://managerzhang10.github.io/agent-roast/) · [中文说明](README.zh-CN.md) · [Download a release](https://github.com/ManagerZhang10/agent-roast/releases/latest)

[![How a missing release reversed the trend in a weekly report](docs/weekly.png)](https://managerzhang10.github.io/agent-roast/)

## Try the weekly review

“I remember a drop. Why is the line going up?” A chart skipped last week’s release. Restoring it turned a gain into a loss without changing this week’s score. Then try [the missing columns](https://managerzhang10.github.io/agent-roast/weekly.html#crop). The agent could see them in the source table. The screenshot in the report had cut them off.

Four issues retell 16 moments from real weekly report edits. The dialogue is rewritten, identifying details and links are removed, and scores are illustrative. The demo uses handpicked scenes and reads no logs. Each one has a phrase to try and a rule you can save as a Skill.

Run this in a scratch directory with Node.js 22+ and npm. Open `weekly.html` locally.

```sh
npx -y github:ManagerZhang10/agent-roast#v0.3.1 --weekly --demo --html weekly.html
```

- **Try your own history.** Remove `--demo`. The weekly report covers four seven-day windows ending today, by local calendar date. The standard weekly HTML uses generic descriptions, client names, dates and match counts. Only the built-in demo contains sample dialogue by default.
- **Inspect private excerpts.** Add `--excerpts` only to a local `--weekly --html FILE` run. The first 180 characters of matched messages can appear inside that HTML, including sensitive details. Hiding a quote leaves it in the file. Keep the file private.
- **Take one action.** Switch between what to say and what the agent should do. Choose a win and a source of friction. Download a checklist, copy a prompt or review a Skill ZIP. The PNG and these exports use built-in guidance, never the conversation text. The card also includes the week range.
- **Check the interpretation.** [Bilingual rules](src/weekly.mjs) look for a reader and decision, a format example, a check or an unknown followed by approval, a late audience cue, terse rejection, a corrected status or a repeated boundary. Each category shows its most recent match. Empty slots stay empty. A phrase can be misleading. Use the optional review prompt with your own agent to inspect context.
- **Use the CLI.** `--weekly --prompt` prints up to two actions from the newest week. `--weekly --json` includes all four weeks without private excerpts. `--zh` switches language. The fixed weekly window does not take `--days`.

The first package download uses the network. The CLI runs locally, needs no API key or runtime dependencies, and never contacts a model. Nothing installs a Skill automatically.

## Explore the original activity report

Leave off `--weekly` to see correction signals, activity and response times. The [original demo](docs/demo.html) uses a synthetic month.

```sh
npx -y github:ManagerZhang10/agent-roast#v0.3.1 --html roast.html
```

### Try a coaching rule

1. Pick a habit. The report looks for eight patterns including task switching, duplicate submissions, returning to answered questions, status checks, scope reminders, retries, vague feedback and requests for simpler answers. Expand a habit for an example and a seven-day check. Options without a match are marked **Preventive**.
2. Pick **Quiet** to apply the rules silently or **Nudge** for one reminder per issue. Copy the prompt or download a ZIP and review `agent-roast-coach/SKILL.md` before installing it yourself. These exports contain instructions only. They leave out your counts and conversations.
3. For context, expand **Ask your agent to review a conversation**. Explore freely, test selected hypotheses or focus on late requirements, lost context, decision ownership, evidence of completion or what worked. Paste the review prompt into the conversation of your choice. The report never contacts a model or changes your settings. Your chosen agent handles the text you paste.

For example, when you say a fix still fails, the agent can turn the failing case into a test and report the result after the next change. A week later, check whether your retries include retests.

### What the activity report covers

- A correction rate for each tool with the numerator and denominator. A new prompt in a new session never counts as a correction.
- Five signals. The tool checks for an unresolved problem, a change outside the request, a misunderstanding, an explicit retry and an immediately repeated instruction. It suggests a project rule based on the most frequent signal.
- A local-hour chart and anonymous session numbers for the five sessions with the most matches. Expand the last section for the calculation and skipped records.
- A self-contained HTML file, terminal summary or JSON for your own comparisons.

## Run from source

```sh
git clone https://github.com/ManagerZhang10/agent-roast.git
cd agent-roast
node cli.mjs --weekly --demo --html weekly.html
node cli.mjs --demo --html example.html
node cli.mjs --days 30 --html month.html
node cli.mjs --days 7 --prompt
node cli.mjs --days 7 --json
node cli.mjs --days 7 --zh --html week.html
npm test
```

For the activity report, the default window is the previous 7 × 24 hours. `--days` accepts 1–3660. `--html` refuses to replace an existing file unless you pass `--force`. `--prompt` prints up to two rules with the most matches, with no prompt on an empty history. `--zh` changes the report and prompt language. English and Chinese detection are always enabled.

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
