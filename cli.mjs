#!/usr/bin/env node
import { parseArgs } from 'node:util'
import { analyze, demo } from './src/roast.mjs'
import { render, pct, duration } from './src/report.mjs'
import { daysOption, save } from './src/io.mjs'

const flag = { type: 'boolean' },
  str = { type: 'string' }
async function main() {
  const { values: v } = parseArgs({
    options: {
      demo: flag,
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
    return console.log(`agent-roast [--days 7] [--json] [--html report.html] [--zh] [--force]
  --demo             Synthetic month. No log access.
  --home DIR         Use a different home directory for both agents.
  --codex DIR        Override the Codex sessions directory.
  --claude DIR       Override the Claude projects directory.
  --zh               Render HTML in Chinese.
  --force            Replace an existing HTML report.`)
  if (v.demo && (v.days || v.codex || v.claude || v.home))
    throw Error('Use --demo without history options.')
  const r = v.demo ? demo() : await analyze({ ...v, days: daysOption(v.days ?? 7) })
  if (v.html) save(v.html, render(r, v.zh), v.force)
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
  if (!r.prompts) console.log('  No eligible prompts. Check log paths or try --demo.')
  console.log(v.html ? '  Saved ' + v.html : '  Add --html roast.html for details and a share card.')
}
main().catch((e) => {
  console.error('agent-roast:', e.message)
  process.exitCode = 1
})
