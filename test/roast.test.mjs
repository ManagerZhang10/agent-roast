import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { analyze, demo, event, mark, summarize } from '../src/roast.mjs'
import { render, pct } from '../src/report.mjs'
import { save, daysOption } from '../src/io.mjs'

const now = Date.now()
function sample(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'roast-'))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  function log(file, rows) {
    const target = path.join(home, file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(
      target,
      rows
        .map((r) =>
          typeof r === 'string'
            ? r
            : JSON.stringify({ timestamp: new Date(now - 1000).toISOString(), ...r }),
        )
        .join('\n'),
    )
  }
  return { home, log }
}
const cx = (message) => ({
  type: 'response_item',
  payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text: message }] },
})
const cl = (content) => ({ type: 'user', message: { content } })
test('only human follow-ups and no raw text in exports', async (t) => {
  const { home, log } = sample(t)
  log('.codex/sessions/2026/01/sample.jsonl', [
    { type: 'session_meta', payload: { source: 'cli' } },
    cx('# AGENTS.md instructions for private'),
    cx('super-private-bearer'),
    { type: 'event_msg', payload: { type: 'user_message', message: 'try again' } },
    cx('你理解错了'),
  ])
  log('.claude/projects/user/main.jsonl', [
    cl('hello'),
    cl([{ type: 'tool_result', content: 'try again' }]),
    cl('still broken'),
    { ...cl('try again'), isMeta: true },
    { ...cl('ignored'), origin: { kind: 'agent' } },
  ])
  log('.claude/projects/user/subagents/hidden.jsonl', [cl('try again')])
  log('.codex/sessions/excluded.jsonl', [
    { type: 'session_meta', payload: { source: { subagent: {} } } },
    cx('not a human'),
  ])
  const r = await analyze({ home, now, days: 2 })
  assert.deepEqual([r.sessions, r.prompts, r.flags, r.followups, r.stats.excluded], [2, 4, 2, 2, 1])
  assert.doesNotMatch(JSON.stringify(r) + render(r), /private-bearer|hidden\.jsonl|projects\/user/)
})
test('skips oversized, damaged, old and future rows and reads final unterminated line', async (t) => {
  const { home, log } = sample(t)
  log('.codex/sessions/a.jsonl', [
    '{broken',
    'x'.repeat(2500000),
    { ...cx('old'), timestamp: '2000-01-01' },
    { ...cx('future'), timestamp: '2099-02-02' },
    cx('OK'),
  ])
  const r = await analyze({ home, now, days: 1 })
  assert.deepEqual([r.prompts, r.stats.malformed, r.stats.oversized], [1, 1, 1])
})
test('concurrent clocks are unioned, with idle tails', () => {
  const events = [
    { time: 1000, end: 31000 },
    { time: 121000, end: 151000 },
    { time: 900000, end: 990000 },
  ]
  const r = summarize(
    [
      { agent: 'Claude', events },
      { agent: 'Codex', events },
    ],
    1,
  )
  assert.equal(r.promptMinutes, 4)
  assert.equal(r.responseMinutes, 3)
  assert.equal(r.timedTurns, 6)
})
test('adjacent repeats are local, never count an opener', () => {
  const one = mark('please fix the button')
  assert.equal(mark('please FIX the button!', one.digest).kind, 'repeat')
  assert.equal(mark('try again').kind, null)
  assert.equal(mark('不是这个意思', one.digest).kind, 'misread')
  assert.equal(mark('I only asked for the title', one.digest).kind, 'scope')
  assert.equal(mark('same error', one.digest).kind, 'broken')
  assert.equal(mark('重来', one.digest).kind, 'redo')
  assert.equal(mark('<turn_aborted>'), undefined)
  assert.equal(event({ type: 'assistant', message: { stop_reason: 'end_turn' } }, 'Claude').end, true)
})
test('empty logs have no rate and zero timed responses', async (t) => {
  const { home } = sample(t)
  const r = await analyze({ home, now, days: 1 })
  assert.equal(pct(r.flags, r.followups), '—')
  assert.equal(r.timedTurns, 0)
  assert.match(render(r), /No prompts found/)
  assert.doesNotMatch(render(r), /NaN|Infinity/)
})
test('report output refuses accidental overwrites', (t) => {
  const { home } = sample(t),
    name = path.join(home, 'report.html')
  save(name, 'old')
  assert.throws(() => save(name, 'new'))
  save(name, 'new', true)
  assert.equal(fs.readFileSync(name, 'utf8'), 'new')
  for (const d of ['0', '-2', '1.5', '123456', 'x']) assert.throws(() => daysOption(d))
})
test('demo is reproducible, independent of home and language', () => {
  const entry = fileURLToPath(new URL('../cli.mjs', import.meta.url))
  const run = JSON.parse(execFileSync(process.execPath, [entry, '--demo', '--json']))
  assert.deepEqual(run, demo())
  assert.equal(
    run.flags,
    run.reasons.reduce((n, r) => n + r.count, 0),
  )
  assert.match(render(run, true), /合成演示/)
  assert.match(render(run), /Synthetic demo/)
})

test('CLI analysis joins only final Codex text with a previous prompt, exporting aggregate counts', async (t) => {
  const { home, log } = sample(t)
  const prompt = 'Where is the hidden sample panel?'
  const answer = 'The temporary widget lives in the main demo sidebar.'
  const ts = (secs) => new Date(now - secs * 1000).toISOString()
  const reply = (phase) => ({
    type: 'response_item',
    payload: {
      type: 'message',
      role: 'assistant',
      phase,
      content: [{ type: 'output_text', text: answer }],
    },
  })
  log('.codex/sessions/demo.jsonl', [
    { ...cx(prompt), timestamp: ts(900) },
    { ...reply('commentary'), timestamp: ts(880) },
    { ...cx(prompt), timestamp: ts(800) },
    { ...reply('final_answer'), timestamp: ts(790) },
    { ...cx(prompt), timestamp: ts(600) },
  ])
  const r = await analyze({ home, now, days: 1 })
  assert.deepEqual([r.coach.checks, r.coach.priorAnswer, r.coach.resubmits], [2, 1, 1])
  assert.ok(!('samples' in r.coach))
  assert.doesNotMatch(JSON.stringify(r) + render(r), /hidden sample panel|temporary widget|demo\.jsonl/)
})
