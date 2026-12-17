import { createHash } from 'node:crypto'
import { totals, traits, response } from './coach.mjs'
import { diagnostics, scan } from './io.mjs'

const rules = [
  [
    'broken',
    /still (?:doesn['’]?t|does not|won.t|broken|fails?|not working)|didn.t fix|same (?:error|bug)|还是(?:不行|不对|没|报错)|仍然(?:没|不行)|又报错/i,
  ],
  [
    'scope',
    /i (?:only |specifically )?asked (?:you )?(?:for|to)|i (?:already )?said|you (?:weren.t|were not) supposed|don.t change anything else|我说的是|我只让|我让你的是|别改其他|不要动其他|怎么又改/i,
  ],
  [
    'misread',
    /not what i (?:meant|asked|wanted)|you misunderstood|that.s (?:not right|wrong)|不是这个意思|理解错了|搞错了|弄错了|你错了|不对[，。！,!\s]|^不对$/i,
  ],
  [
    'redo',
    /(?:^|\b)(?:try again|start over|redo (?:it|this)|revert (?:that|it)|undo that)\b|重新来|重做|重来|撤销刚才|退回上一版|再试一次/i,
  ],
]
const boilerplate =
  /^(?:# AGENTS\.md instructions|<environment_context|<permissions instructions|<turn_aborted|<user_shell_command|<system-reminder|<local-command|<command-name|<task-notification|<teammate-message|<subagent_notification|<skill>|<instructions>|<app-context)/i
function text(blocks) {
  if (typeof blocks === 'string') return blocks.trim()
  if (!Array.isArray(blocks)) return ''
  return blocks
    .filter((b) => ['text', 'input_text'].includes(b?.type) && typeof b.text === 'string')
    .map((b) => b.text)
    .join(' ')
    .trim()
}

export function event(row, agent) {
  const p = row.payload
  if (agent === 'Codex') {
    if (row.type === 'event_msg' && ['task_complete', 'turn_aborted'].includes(p?.type))
      return { end: true }
    if (row.type !== 'response_item' || p?.type !== 'message') return
    if (p.role === 'assistant' && p.phase === 'final_answer') return { end: true }
    if (p.role !== 'user') return
    return { message: text(p.content) }
  }
  if (row.type === 'assistant' && ['end_turn', 'stop_sequence'].includes(row.message?.stop_reason))
    return { end: true }
  if (row.type !== 'user' || (row.origin?.kind && row.origin.kind !== 'human')) return
  return { message: text(row.message?.content) }
}

// Classify in memory. Use digests for local comparisons. Never export them.
export function mark(message, previous) {
  if (!message || boilerplate.test(message)) return
  const norm = message
    .toLowerCase()
    .replace(/[\p{P}\s]+/gu, ' ')
    .trim()
  const digest = createHash('sha256').update(norm).digest('hex')
  let kind = null
  if (previous) {
    const excerpt = message.split(/\n(?:```|> )/)[0].slice(0, 350)
    kind = rules.find(([, pattern]) => pattern.test(excerpt))?.[0] ?? null
    if (!kind && norm.length >= 12 && digest === previous) kind = 'repeat'
  }
  return { digest, kind }
}

export async function analyze(options) {
  const stats = diagnostics(),
    sessions = new Map()
  await scan(options, stats, (row, agent, id, time) => {
    const e = event(row, agent)
    const reply = response(row, agent)
    if (!e && !reply) return
    const s = sessions.get(id) ?? { agent, events: [] },
      last = s.events.at(-1)
    if (reply && last && !last.reply && time >= last.time) last.reply = { ...reply, time }
    if (reply || e.end) {
      if (last && !last.end && time >= last.time) last.end = time
      return
    }
    const flag = mark(e.message, s.previous)
    if (!flag) return
    s.previous = flag.digest
    s.events.push({ time, kind: flag.kind, digest: flag.digest, ...traits(e.message) })
    sessions.set(id, s)
  })
  const selected = [...sessions.values()]
  const coach = totals(selected)
  // Public JSON has aggregate counts only, including when coaching is enabled.
  delete coach.samples
  return { ...summarize(selected, options.days, stats), coach }
}

const count = (a, key) => a.filter((x) => x.kind === key).length
function union(intervals) {
  let edge = -Infinity,
    ms = 0
  for (const [from, to] of intervals.sort((a, b) => a[0] - b[0])) {
    ms += Math.max(0, to - Math.max(edge, from))
    edge = Math.max(edge, to)
  }
  return Math.round(ms / 60000)
}

export function summarize(sessions, days, stats = diagnostics()) {
  const events = sessions.flatMap((s) => s.events)
  const activity = [],
    waiting = [],
    hours = Array(24).fill(0)
  for (const s of sessions) {
    s.events.forEach(({ time, end }, i) => {
      const next = s.events[i + 1]?.time
      hours[new Date(time).getHours()]++
      activity.push([time, next > time && next - time <= 300000 ? next : time + 60000])
      if (end > time && end - time <= 3600000) waiting.push([time, Math.min(end, next ?? end)])
    })
  }
  const byAgent = ['Codex', 'Claude'].map((agent) => {
    const group = sessions.filter((s) => s.agent === agent)
    const follow = group.flatMap((s) => s.events.slice(1))
    return {
      agent,
      sessions: group.length,
      followups: follow.length,
      flags: follow.filter((e) => e.kind).length,
    }
  })
  const reasons = ['broken', 'scope', 'misread', 'redo', 'repeat']
    .map((id) => ({ id, count: count(events, id) }))
    .sort((a, b) => b.count - a.count)
  const hotspots = sessions
    .map((s, i) => ({
      number: i + 1,
      agent: s.agent,
      prompts: s.events.length,
      flags: s.events.filter((e) => e.kind).length,
    }))
    .filter((s) => s.flags)
    .sort((a, b) => b.flags - a.flags)
    .slice(0, 5)
  return {
    days,
    sessions: sessions.length,
    prompts: events.length,
    followups: events.length - sessions.length,
    flags: events.filter((x) => x.kind).length,
    promptMinutes: union(activity),
    responseMinutes: union(waiting),
    timedTurns: waiting.length,
    hours,
    byAgent,
    reasons,
    hotspots,
    stats,
  }
}

export function demo() {
  let seed = 122
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sessions = Array.from({ length: 64 }, (_, i) => {
    let time = new Date(2026, 0, 1 + (i % 28), Math.floor((8 + rnd() * 17) % 24), 0).getTime()
    const agent = i % 3 ? 'Codex' : 'Claude'
    const events = Array.from({ length: 3 + Math.floor(rnd() * 12) }, (_, j) => {
      time += Math.floor(30000 + rnd() * 240000)
      const kind =
        j && rnd() < (i % 3 ? 0.18 : 0.13)
          ? ['broken', 'broken', 'broken', 'scope', 'scope', 'misread', 'redo', 'repeat'][
              Math.floor(rnd() * 8)
            ]
          : null
      return { time, kind, end: time + Math.floor(10000 + rnd() * 130000) }
    })
    return { agent, events }
  })
  const coach = totals(sessions)
  delete coach.samples
  return { ...summarize(sessions, 30, { ...diagnostics(), files: sessions.length }), coach, demo: true }
}
