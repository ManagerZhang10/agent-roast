import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mark, demo } from '../src/roast.mjs'
import { traits, response, totals } from '../src/coach.mjs'
import { plan, compose, skill, perspectives, reviewPrompt } from '../src/plan.mjs'
import { archive, coachScript } from '../src/workbench.mjs'

const question = 'Why is the private fixture hidden?'
const answer = 'The sandbox setting for this synthetic fixture hides it from the menu.'
function chat(...rows) {
  let previous
  const events = rows.map(([seconds, msg, body]) => {
    const flag = mark(msg, previous)
    previous = flag.digest
    const time = seconds * 1000
    const reply = response(
      { type: 'assistant', message: { stop_reason: 'end_turn', content: body } },
      'Claude',
    )
    return { time, ...flag, ...traits(msg), reply: reply && { time: time + 2000, ...reply } }
  })
  return { agent: 'Claude', events }
}
test('returns count distinct other threads and strict time boundaries', () => {
  const work = chat([0, 'first'], [300, '我忘了上次定的什么'], [7510, 'third'])
  const two = [chat([5, 'one'], [10, 'one again']), chat([60, 'two'])]
  assert.equal(totals([work, ...two]).busy, 0)
  const c = totals([work, ...two, chat([70, 'three'])])
  assert.equal(c.busy, 1)
  assert.equal(c.returns, 1)
  assert.equal(c.samples.busy[0].crossed, 3)
  assert.equal(c.afterBusy, 1)
  assert.equal(c.matchedOthers, 0)
})
test('a resubmission with no final text is separate from a repeated question', () => {
  const c = totals([chat([0, question, []], [9, question], [29, question])])
  assert.equal(c.resubmits, 2)
  assert.equal(c.fast, 1)
  assert.equal(c.priorAnswer, 0)
  assert.equal(
    response(
      { type: 'assistant', message: { stop_reason: 'end_turn', content: [{ type: 'tool_use' }] } },
      'Claude',
    ),
    undefined,
  )
})
test('matching questions require a recent substantial final answer in the same chat', () => {
  const c = totals([chat([0, question, answer], [75, 'Thanks'], [150, question])])
  assert.equal(c.priorAnswer, 1)
  assert.equal(c.resubmits, 0)
  assert.doesNotMatch(JSON.stringify(c), /private fixture|sandbox setting|digest/)
  for (const body of [
    undefined,
    'yes',
    'I cannot give a reliable answer without more context.',
    'Can you provide an example to check?',
  ]) {
    assert.equal(totals([chat([0, question, body], [120, question])]).priorAnswer, 0)
  }
  assert.equal(totals([chat([0, question, answer]), chat([120, question])]).priorAnswer, 0)
  assert.equal(totals([chat([0, question, answer], [86401, question])]).priorAnswer, 0)
  assert.equal(
    totals([
      chat([0, question, answer], ...Array.from({ length: 12 }, (_, i) => [i + 1, 'idea ' + i]), [
        60,
        question,
      ]),
    ]).priorAnswer,
    0,
  )
})
test('recall excludes checks, status and alternate conditions', () => {
  for (const s of [
    '这次更新的进度如何？',
    '再核实一下应该是哪一项？',
    '如果我换成小屏呢？',
    'What is the current limit?',
    'Any updates?',
    'Can you verify the answer?',
  ]) {
    assert.equal(traits(s).question, false, s)
  }
  const c = totals([chat([0, '进度怎么样？'], [90, '怎么样了'], [180, 'any updates?'])])
  assert.deepEqual([c.pollRuns, c.pollSessions], [2, 1])
  assert.equal(traits('怎么把空列表转成字典？').question, true)
})
test('feedback, scope and simpler wording have separate triggers', () => {
  const c = totals([
    chat(
      [0, 'start', answer.repeat(12)],
      [5, '太长了'],
      [20, '不太行'],
      [27, '我只让你改颜色'],
      [30, '还是不行，空列表依旧报错'],
    ),
  ])
  assert.deepEqual([c.longThenSimplify, c.vague, c.scope, c.retry], [1, 1, 1, 1])
  assert.equal(traits('不行，请把背景换成浅色').vague, false)
})
test('exports use only the selected instructions and no evidence or history', () => {
  const rows = plan(totals([]), true)
  assert.equal(rows.length, 8)
  assert.equal(
    rows.some((r) => r.count > 0),
    false,
  )
  assert.equal(compose([]), '')
  const picks = rows.slice(0, 1)
  const md = skill(picks, true, false)
  assert.match(md, /^---\nname: agent-roast-coach\ndescription:/)
  assert.match(md, /默默执行/)
  assert.ok(md.includes(rows[0].rule))
  assert.ok(!md.includes(rows[1].rule) && !md.includes(rows[0].evidence))
  assert.ok(reviewPrompt(picks, true).includes(rows[0].title))
  assert.ok(!reviewPrompt([], true).includes(rows[0].title))
  assert.ok(!reviewPrompt(picks, true).includes(rows[0].evidence))
  const zip = Buffer.from(archive(md))
  assert.equal(zip.readUInt32LE(0), 0x04034b50)
  assert.equal(zip.readUInt32LE(zip.length - 22), 0x06054b50)
  const offset = 30 + zip.readUInt16LE(26)
  assert.equal(zip.subarray(30, offset).toString(), 'agent-roast-coach/SKILL.md')
  assert.equal(zip.subarray(offset, offset + zip.readUInt32LE(18)).toString(), md)
})
test('demo prompt is reproducible and uses the default selection', () => {
  assert.doesNotThrow(() => new Function(coachScript))
  const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url))
  for (const zh of [true, false]) {
    const out = execFileSync(process.execPath, [cli, '--demo', '--prompt', ...(zh ? ['--zh'] : [])], {
      encoding: 'utf8',
    })
    assert.equal(out.trim(), compose(plan(demo().coach, zh).slice(0, 2), zh))
  }
})

test('review perspectives stay distinct, scoped and evidence-based', () => {
  for (const zh of [true, false]) {
    const rows = plan(totals([]), zh)
    const prompts = perspectives(zh).map(([id]) =>
      reviewPrompt(id === 'focus' ? rows.slice(0, 1) : [], zh, id),
    )
    assert.equal(new Set(prompts).size, 7)
    for (const prompt of prompts) assert.match(prompt, zh ? /不读其他会话/ : /read other chats/)
  }
})
