import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { writerDemo } from '../src/weekly-demo.mjs'
import { weeklyReport } from '../src/weekly.mjs'
import { weeklyPage } from '../src/weekly-page.mjs'
import { weeklyPrompt, practice, weeklySkill } from '../src/weekly-guides.mjs'

const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url))
const now = +new Date(2026, 2, 29, 14)
function fixture(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'roast-week-'))
  t.after(() => fs.rmSync(home, { force: true, recursive: true }))
  function chat(name, texts, agent = 'Codex', age = 0) {
    const dir = path.join(home, agent === 'Codex' ? '.codex/sessions' : '.claude/projects')
    fs.mkdirSync(dir, { recursive: true })
    const rows = texts.map((text, i) => {
      const time = new Date(now)
      time.setDate(time.getDate() - age)
      time.setMinutes(i - 10)
      const role = i % 2 ? 'assistant' : 'user'
      return JSON.stringify({
        timestamp: time.toISOString(),
        ...(agent === 'Codex'
          ? {
              type: 'response_item',
              payload: {
                type: 'message',
                role,
                phase: i % 2 ? 'final_answer' : undefined,
                content: [{ type: i % 2 ? 'output_text' : 'input_text', text }],
              },
            }
          : { type: role, message: { content: text, stop_reason: i % 2 ? 'end_turn' : undefined } }),
      })
    })
    fs.writeFileSync(path.join(dir, name + '.jsonl'), rows.join('\n'))
  }
  return { home, chat }
}
test('four adapted issues cover both roles and both outcomes in both languages', () => {
  for (const zh of [false, true]) {
    const actual = JSON.parse(
      execFileSync(process.execPath, [cli, '--weekly', '--demo', '--json', ...(zh ? ['--zh'] : [])], {
        encoding: 'utf8',
      }),
    )
    assert.deepEqual(actual, writerDemo(zh))
    assert.equal(actual.weeks.length, 4)
    for (const w of actual.weeks) {
      assert.deepEqual(
        w.items.map((x) => x.slot),
        ['humanWin', 'agentWin', 'humanGap', 'agentGap'],
      )
      for (const entry of w.items)
        assert.ok(entry.lines.length >= 3 && entry.habit && entry.rule && entry.say && entry.check)
    }
    const page = weeklyPage(actual, zh)
    const items = actual.weeks.flatMap((w) => w.items)
    assert.equal(new Set(items.map((it) => it.key)).size, items.length)
    assert.deepEqual(
      items.map((it) => it.key),
      writerDemo(!zh).weeks.flatMap((w) => w.items.map((it) => it.key)),
    )
    assert.ok(items.every((it) => /^[a-z-]+$/.test(it.key)))
    assert.doesNotMatch(
      JSON.stringify(actual),
      /https?:|@[a-z0-9._+-]+\.[a-z]+|\d{4}[-/]\d\d[-/]\d\d|\/(Users|home)\//i,
    )
    assert.ok(page.includes(zh ? '周报改稿 · 脱敏改编' : 'ADAPTED DEMO'))
    for (const item of items) {
      const exports = [weeklySkill([item], zh), practice([item], zh)].join('\n')
      for (const l of item.lines) {
        assert.ok(['draft', 'revision', 'note', 'agent', 'you'].includes(l.speaker))
        assert.ok(l.text && !exports.includes(l.text))
        if (l.text.includes('%')) assert.ok(item.source)
      }
    }
    assert.doesNotThrow(() => new Function(page.split('<script>')[1].split('</script>')[0]))
  }
})
test('local signals are assigned by week and never contain the raw text by default', async (t) => {
  const { home, chat } = fixture(t)
  chat('notes', [
    'The manager must decide whether to open Zephyr Hall.',
    'I checked the figures in the Zephyr appendix.',
    'Correct. Send the short version.',
  ])
  chat('task', ['Zephyr build planned next week.', 'Zephyr shipped.', 'It has not launched.'])
  chat('late', ['写一份周报。', '这是本周的成果。', '忘了说，给主管看的。'], 'Claude', 7)
  chat(
    'old',
    ['Only change the title.', 'I rewrote all sections.', 'I only asked to change the title.'],
    'Codex',
    28,
  )
  const data = await weeklyReport({ home, now })
  assert.deepEqual(data.weeks[0].items.map((x) => x.key).sort(), ['decision', 'status', 'verify'])
  assert.deepEqual(
    data.weeks[1].items.map((x) => x.key),
    ['audience'],
  )
  assert.equal(data.weeks[3].items.length, 0)
  assert.doesNotMatch(weeklyPage(data) + JSON.stringify(data), /Zephyr|给主管看的|notes[.]jsonl/)
  assert.equal(data.weeks[1].items[0].source.slice(0, 6), 'Claude')
})
test('explicit excerpts are inert and all action exports stay independent of the source', async (t) => {
  const { home, chat } = fixture(t)
  const secret = 'synthetic-canary-6132'
  chat('test', [
    'Only change the title. ' + secret + '</script><b>fake</b>',
    'Rewrote everything.',
    'I only asked for the title.',
  ])
  const data = await weeklyReport({ home, now, excerpts: true })
  const page = weeklyPage(data),
    items = data.weeks[0].items
  assert.equal(items[0].key, 'scope')
  assert.ok(page.includes(secret))
  assert.equal(page.split('</script>').length, 2)
  assert.doesNotMatch(page, /<b>fake/)
  for (const fn of [weeklyPrompt, practice, weeklySkill]) {
    assert.ok(!fn(items, true).includes(secret))
    assert.ok(!fn(items, false).includes(secret))
  }
})
test('no role labels or recommendations without a matching exchange', async (t) => {
  const { home, chat } = fixture(t)
  chat('unanswered', ['The team must decide whether to extend a trial.'])
  chat('planned', ['Planned for Friday', 'The feature has not launched yet.', 'It has not launched.'])
  chat('different', ['Another thread.', 'I checked the calculation.'])
  chat('noaccept', ['Correct.'])
  const data = await weeklyReport({ home, now })
  assert.ok(data.weeks.every((w) => w.items.length === 0))
})
test('private excerpts and time windows require an explicit compatible mode', () => {
  for (const flags of [
    ['--excerpts'],
    ['--weekly', '--excerpts', '--json'],
    ['--weekly', '--demo', '--excerpts'],
    ['--weekly', '--days', '10'],
  ]) {
    const result = spawnSync(process.execPath, [cli, ...flags], { encoding: 'utf8' })
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
  }
})

test('four distinct weeks survive month, year and leap day boundaries', async (t) => {
  const { home, chat } = fixture(t)
  chat('first', [
    'Only change the title.',
    'I rewrote all sections.',
    'I only asked to change the title.',
  ])
  const run = async (year, month, day) =>
    weeklyReport({ home, now: +new Date(year, month - 1, day, 17) })
  const report = await run(2026, 4, 2)
  assert.deepEqual(
    report.weeks.map((x) => x.period),
    ['03/27 – 04/02', '03/20 – 03/26', '03/13 – 03/19', '03/06 – 03/12'],
  )
  assert.equal(report.weeks[0].items[0].key, 'scope')
  const january = await run(2026, 1, 10)
  assert.deepEqual(
    january.weeks.map((x) => x.period),
    ['01/04 – 01/10', '12/28 – 01/03', '12/21 – 12/27', '12/14 – 12/20'],
  )
  const leap = await run(2024, 3, 7)
  assert.equal(leap.weeks[1].period, '02/23 – 02/29')
})
