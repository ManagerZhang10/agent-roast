import { scan, diagnostics } from './io.mjs'
import { event, mark } from './roast.mjs'
import { guides } from './weekly-guides.mjs'

const signals = {
  decision: /决定|选哪|是否应该|要不要|需不需要|\b(?:decide|whether|choose between)\b/i,
  reader:
    /主管|领导|老板|团队|经理|董事会|负责人|收件人|读者|客户|全员|发到群|发在群|\b(?:director|board|lead|audience|manager|team|customer|client|reader|slack|newsletter)\b/i,
  example: /示例|样例|照着|格式参考|例如|\b(?:example|template|format like|follow this)\b/i,
  verified:
    /核算|验算|复算|核对过|重新算|算式|÷|百分点|\b(?:verified|recalculated|checked|divided by|percentage points)\b/i,
  unknown:
    /尚未确认|待确认|未指定|没有提供|无法确认|缺少依据|\b(?:unconfirmed|not confirmed|not provided|unknown|missing evidence)\b/i,
  accept:
    /^(?:对[，。！ ]|很好|没错|就按这个|这样就行|完全正确|正是|保留这|满意|可以的|太好了|很好用|好极了|(?:yes|correct|great|perfect|exactly|keep that|looks good|use that)\b)/i,
  late: /忘了说|补充一下|其实是给|忘记说|忘了提|补充一点|forgot to (?:say|mention)|actually (?:for|going to)/i,
  feedback:
    /^(?:重来|不行|不太行|不合适|不好|太干了|太笼统|太啰嗦|太长了|再改改|再来一次|重做|try again|not good|redo it|too (?:long|dry|vague)|nope)[!！。.?？ ]*$/i,
  planned: /计划|预计|待定|正在|还没|下周|\b(?:scheduled|target|pending|planned|expected|next week)\b/i,
  done: /已(?:经)?(?:上线|发布|完成|交付|结束|验收)|均已|\b(?:has launched|have completed|shipped|launched|was delivered|finished|is complete)\b/i,
  undo: /还没|并未|尚未|没有完成|只是预计|只是目标|没有上线|只计划|\b(?:not (?:done|yet|launched|finished|completed)|still pending|hasn.t|haven.t|not been|only scheduled)\b/i,
  limit:
    /只改|只动|只需要|不要改|不要动|别动|保留原|(?:only (?:edit|change|update|rewrite|revise)|leave .{0,40} alone|do not change)/i,
  scope:
    /我只让|我说过|不是让你|没让你|说了别|不要动其他|我只要|i only asked|asked you not|i said|don't touch the rest/i,
}
function features(text) {
  const sample = text.slice(0, 800)
  return Object.fromEntries(Object.entries(signals).map(([key, re]) => [key, re.test(sample)]))
}
function finalText(row, agent) {
  const p = row.payload
  const content =
    agent === 'Codex' &&
    row.type === 'response_item' &&
    p?.role === 'assistant' &&
    p.phase === 'final_answer'
      ? p.content
      : agent === 'Claude' &&
          row.type === 'assistant' &&
          ['end_turn', 'stop_sequence'].includes(row.message?.stop_reason)
        ? row.message.content
        : null
  if (typeof content === 'string') return content.trim()
  if (!Array.isArray(content)) return ''
  return content
    .filter((x) => ['text', 'output_text'].includes(x?.type) && typeof x.text === 'string')
    .map((x) => x.text)
    .join(' ')
    .trim()
}
const label = (date) =>
  [date.getMonth() + 1, date.getDate()].map((x) => String(x).padStart(2, '0')).join('/')
// Calendar boundaries are local, so DST does not move a turn to the wrong week.
function boundaries(now) {
  return Array.from({ length: 4 }, (_, i) => {
    const end = new Date(now)
    end.setDate(end.getDate() - i * 7)
    const start = new Date(end)
    start.setDate(end.getDate() - 6)
    start.setHours(0, 0, 0, 0)
    return { start: +start, period: label(start) + ' – ' + label(end) }
  })
}
function classify(prev, reply, next) {
  const u = prev.f,
    a = reply?.f,
    v = next?.f
  if (!a) return []
  const found = []
  if (u.reader && u.decision) found.push('decision')
  if (u.example && prev.length >= 20) found.push('template')
  if (a.verified && v?.accept) found.push('verify')
  if (a.unknown && v?.accept) found.push('unknown')
  if (!u.reader && v?.late && v.reader) found.push('audience')
  if (v?.feedback) found.push('feedback')
  if (u.planned && a.done && !a.undo && v?.undo) found.push('status')
  if (u.limit && v?.scope) found.push('scope')
  return found
}
function clue(key, zh) {
  const choices = {
    decision: ['The request named a reader and a decision.', '要求里同时出现了读者和要做的决定。'],
    template: ['The request included an example or format cue.', '要求里出现了样例或参考格式。'],
    verify: [
      'A calculation or verification cue preceded an approving reply.',
      '助手提到核算或验证，下一条用户消息有认可措辞。',
    ],
    unknown: [
      'A missing fact was flagged before an approving reply.',
      '助手标出信息缺口，下一条用户消息有认可措辞。',
    ],
    audience: ['A reader was mentioned in a later clarification.', '初稿后补充了读者或发送渠道。'],
    feedback: ['A short rejection followed a response.', '答复后出现简短否定。'],
    status: [
      'A plan, a completion phrase and a later correction appeared in order.',
      '先出现计划，再出现完成措辞，随后用户更正。',
    ],
    scope: [
      'An editing constraint was followed by a scope correction.',
      '原要求有范围限制，答复后用户又重申了边界。',
    ],
  }
  return choices[key][zh ? 1 : 0]
}
export async function weeklyReport({ now = Date.now(), zh = false, excerpts = false, ...paths } = {}) {
  const cutoffs = boundaries(now),
    stats = diagnostics()
  const weeks = cutoffs.map(({ period }) => ({
    period,
    theme: zh ? '本机协作记录' : 'Local collaboration history',
    items: [],
  }))
  const sessions = new Map(),
    library = guides(zh)
  function turn(speaker, text, time) {
    const item = { speaker, time, length: text.length, f: features(text) }
    if (excerpts) item.text = text.replace(/\s+/g, ' ').slice(0, 180)
    return item
  }
  await scan({ ...paths, now, days: 29 }, stats, (row, agent, id, time) => {
    if (time < cutoffs.at(-1).start) return
    const e = event(row, agent)
    if (!e) return
    if (e.message && mark(e.message)) {
      if (!sessions.has(id)) sessions.set(id, { agent, turns: [] })
      sessions.get(id).turns.push(turn('you', e.message, time))
    } else if (e.end) {
      const prev = sessions.get(id)?.turns.at(-1)
      if (!prev || time < prev.time || prev.reply) return
      const text = finalText(row, agent)
      if (text) prev.reply = turn('agent', text, time)
    }
  })
  for (const { agent, turns } of sessions.values()) {
    for (const [i, prev] of turns.entries()) {
      const index = cutoffs.findIndex((c) => prev.time >= c.start)
      const next = turns[i + 1],
        answer = prev.reply
      if (!answer || answer.time > (next?.time ?? now)) continue
      for (const key of classify(prev, answer, next)) {
        const last = ['decision', 'template'].includes(key) ? answer : next
        if (cutoffs.findIndex((c) => last.time >= c.start) !== index) continue
        const items = weeks[index].items
        const old = items.find((x) => x.key === key)
        if (old) {
          old.matches++
          if (old.at >= prev.time) continue
          items.splice(items.indexOf(old), 1)
        }
        const g = library[key],
          evidence = [prev, answer, ...(last === answer ? [] : [last])]
        const lines = excerpts
          ? evidence.map(({ speaker, text }) => ({ speaker, text }))
          : [{ speaker: 'signal', text: clue(key, zh) }]
        items.push({
          ...g,
          action: g.title,
          at: prev.time,
          source: agent + ' · ' + label(new Date(prev.time)),
          lines,
          matches: old?.matches ?? 1,
        })
      }
    }
  }
  for (const week of weeks) {
    week.items.sort((a, b) => b.matches - a.matches || b.at - a.at || a.key.localeCompare(b.key))
    for (const item of week.items) delete item.at
  }
  return { weeks, stats, excerpts }
}
