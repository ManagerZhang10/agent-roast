#!/usr/bin/env node
import { weeklyReport } from './src/weekly.mjs'
import { writerDemo } from './src/weekly-demo.mjs'
import { weeklyPage } from './src/weekly-page.mjs'
import { weeklyPrompt } from './src/weekly-guides.mjs'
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
      weekly: flag,
      excerpts: flag,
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
  --weekly           Four rolling weeks with wins, friction, practice and Skills.
  --excerpts         Include private conversation snippets in local weekly HTML only.
  --prompt           Print a copyable prompt based on up to two observed habits.
  --demo             Synthetic examples only. No log access.
  --home DIR         Use a different home directory for both agents.
  --codex DIR        Override the Codex sessions directory.
  --claude DIR       Override the Claude projects directory.
  --zh               Render HTML and prompts in Chinese.
  --force            Replace an existing HTML report.`)
  if (v.demo && (v.days || v.codex || v.claude || v.home))
    throw Error('Use --demo without history options.')
  if (v.json && v.prompt) throw Error('Choose either --json or --prompt.')
  if (v.excerpts && (!v.weekly || !v.html || v.json || v.demo))
    throw Error('Use --excerpts only with --weekly --html FILE on local history.')
  if (v.weekly) {
    if (v.days) throw Error('--weekly uses four fixed seven-day periods. Omit --days.')
    const report = v.demo ? writerDemo(v.zh) : await weeklyReport(v)
    if (v.html) save(v.html, weeklyPage(report, v.zh), v.force)
    if (v.excerpts)
      console.error(
        v.zh
          ? '本地 HTML 含真实对话摘录，请勿分享。'
          : 'Private HTML contains real conversation excerpts. Do not share the file.',
      )
    if (v.json) return console.log(JSON.stringify(report, null, 2))
    const { items, period } = report.weeks[0]
    if (v.prompt) {
      const picks = [
        items.find((x) => x.slot.endsWith('Win')),
        items.find((x) => x.slot === 'agentGap') ?? items.find((x) => x.slot.endsWith('Gap')),
      ].filter(Boolean)
      if (picks.length) return console.log(weeklyPrompt(picks, v.zh))
      console.error(v.zh ? '本周未匹配到足够线索。' : 'No matching evidence this week.')
      return
    }
    console.log('Agent Roast · ' + period + (report.demo ? ' · DEMO' : ''))
    for (const week of report.weeks)
      console.log(week.period + '   ' + week.items.length + (v.zh ? ' 项复盘' : ' review items'))
    if (v.html) console.log('Saved ' + v.html)
    else console.log('Use --html weekly.html for the interactive report.')
    return
  }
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
