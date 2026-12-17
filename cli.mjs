#!/usr/bin/env node
import { parseArgs } from 'node:util'
import { analyze, demo } from './src/roast.mjs'
import { render, pct, duration } from './src/report.mjs'
import { plan, compose } from './src/plan.mjs'
import { daysOption, save } from './src/io.mjs'

const flag = { type: 'boolean' },
  str = { type: 'string' }
async function main() {
  const { values: v } = parseArgs({
    options: {
      demo: flag,
      prompt: flag,
      days: str,
      html: str,
      zh: flag,
      force: flag,
      help: { ...flag, short: 'h' },
      json: flag,
      codex: str,
      claude: str,
      home: str,
    },
  })
  if (v.help)
    return console.log(`agent-roast [--days 7] [--json | --prompt] [--html report.html] [--zh] [--force]
  --prompt           Print a copyable prompt based on up to two observed habits.
  --demo             Synthetic month. No log access.
  --home DIR         Use a different home directory for both agents.
  --codex DIR        Override the Codex sessions directory.
  --claude DIR       Override the Claude projects directory.
  --zh               Render HTML and prompts in Chinese.
  --force            Replace an existing HTML report.`)
  if (v.demo && (v.days || v.codex || v.claude || v.home))
    throw Error('Use --demo without history options.')
  if (v.json && v.prompt) throw Error('Choose either --json or --prompt.')
  const r = v.demo ? demo() : await analyze({ ...v, days: daysOption(v.days ?? 7) })
  if (v.html) save(v.html, render(r, v.zh), v.force)
  const picks = plan(r.coach, v.zh)
    .filter((x) => x.count > 0)
    .slice(0, 2)
  if (v.prompt) {
    if (!picks.length) {
      console.error(
        v.zh
          ? '没有命中，打开 HTML 报告可选预防提醒。'
          : 'No matches. Open the HTML report for preventive options.',
      )
      return
    }
    return console.log(compose(picks, v.zh))
  }
  if (v.json) return console.log(JSON.stringify(r, null, 2))
  console.log(`\n  Agent Roast ✷   ${r.days} days ${r.demo ? '· DEMO' : ''}
  ${pct(r.flags, r.followups)}   ${r.flags}/${r.followups} follow-ups look like corrections or retries
  ${r.prompts} prompts · ${r.sessions} sessions · ~${duration(r.promptMinutes)} prompt activity
  ${r.timedTurns ? duration(r.responseMinutes) : '—'} response window · ${r.timedTurns}/${r.prompts} timed turns
`)
  for (const a of r.byAgent)
    console.log(
      '  ' +
        a.agent.padEnd(10) +
        pct(a.flags, a.followups).padStart(7) +
        '   ' +
        a.flags +
        '/' +
        a.followups,
    )
  console.log('\n  ' + r.reasons.map((x) => x.id + ' ' + x.count).join(' · '))
  const { files, malformed, oversized, unreadable } = r.stats
  console.log(
    `  ${files} logs · ${unreadable} unreadable · ${malformed} malformed rows · ${oversized} large rows skipped`,
  )
  if (picks.length)
    console.log('  ' + (v.zh ? '这周试试' : 'Try this week') + ' · ' + picks[0].title + '   (--prompt)')
  if (!r.prompts) console.log('  No eligible prompts. Check log paths or try --demo.')
  console.log(v.html ? '  Saved ' + v.html : '  Add --html roast.html for details and a share card.')
}
main().catch((e) => {
  console.error('agent-roast:', e.message)
  process.exitCode = 1
})
