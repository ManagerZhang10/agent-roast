// Work from observable turns. Keep prompts and response bodies out of the result.
const minute = 60_000
const request =
  /[?？]|什么|多少|哪[个里种些]|为什么|怎么|啥|能不能|是不是|是否|了吗|了没|对吗|(?:^|\s)(?:who|what|when|where|how|why|does|is|are|can)\b/i
const check =
  /现在|目前|最新|还剩|此时|了吗|好了没|怎么样了|进度|多少了|在哪一步|跑完|状态|到哪了|有变化|验证|核实|确认|检查|重跑|再看|换成|如果|假如|刚刚|更新|今天|昨日|另一|区别|批次|版本|演示|复查|刚才|解释|再讲|没懂|还是|没回答|\b(?:now|yet|today|verify|check|status|progress|another|current|updated|instead|again|clarify)\b/i
const progress =
  /^(?:(?:你|那|这个|那个|任务|请问|所以|目前|现在|这边|项目|帮我看下|进度|的|已经|还|啊|呢|啦|呀|哦|好|嗯|到底|怎么样|怎样|什么情况|如何|到哪[儿里一步]?|跑到哪|做得|搞定|做完|跑完|完成|好没|还有多久|多久|了|吗|没|有|情况|什么|百分之几|到多少|是多少|进展|进度条|怎样了){1,13}|(?:any )?(?:update|updates|progress|status|done|how is it going|how's it going|are we there)(?: yet| now)?)$/i
const statusWords =
  /怎么样|进度|怎样|什么情况|到哪|如何了|还要多久|还有多久|进展|没[啊呢]?$|好了吗|完了吗|完成了吗|搞定了吗|\b(?:updates?|status|progress|going|done|there)\b/i
const recap =
  /我(?:有点|都|也|又|已经|现在)?(?:忘了|忘记|记不清|不记得|没跟上|搞混|搞不清)|(?:我们|咱们|刚才|之前|上次).{0,8}(?:说到哪|做到哪|聊到哪|定的什么|结论是啥|在做什么|为啥要)|(?:帮我|给我|你先)(?:再|重新)?(?:回顾一下|回忆一下|捋一下)(?:之前|上次|刚才|我们)|i (?:forgot|lost track|can.t remember)|where (?:were we|did we leave off)|remind me (?:where|what we|why we)/i
const shorten =
  /没看懂|没听懂|没太懂|没理解你|看不懂|说人话|通俗(?:点|一[些点])|大白话|没搞懂|我不懂|我没明白|太长了|你说的太复杂|有点绕|讲简单|说简单|太啰嗦|能不能简单|直接说结论|直接给我结论|i (?:don.t|didn.t) (?:follow|understand)|too (?:long|verbose)|in plain (?:english|language)|simplify that/i
const vague =
  /^(?:嗯|啊|这[个样]|这个版本|感觉|我觉得|好像|还是|有点|很|太|不太|再|好|真的|这个效果|不够|能不能|可以|你|给我|改|帮我)*(?:不行|不对|不太行|不好看|不好|太丑|好丑|不喜欢|不满意|不够好|太差|没感觉|差点意思|有点怪|重做|重来|换一个|换个|改一下|改改|优化一下|改一改|试试|try again|redo it|nope|bad|i don.t like it|make it better|still wrong)(?:了|啊|吧|呀|呢|一下|一次|一版|再来|再试试|换一个|重来|重新做|重做)*$/i
const uncertainty =
  /未能|还没|暂时无法|缺少|没有足够|请提供|需要你|待确认|没查到|不确定|需要确认|稍后|我先去|我去查|还在|请稍等|未核实|正在查|无法确认|还不能|i (?:can.t|cannot|need|will)|not sure|inconclusive|please (?:send|provide|clarify)/i
const clean = (s) =>
  s
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, ' ')
    .trim()
export function traits(text) {
  const s = text
    .trim()
    .replace(/^(?:嗯|哦|啊|那|请问)[，,。 ]+/, '')
    .slice(0, 161)
  const normal = clean(s)
  const short = s.length <= 100
  const poll =
    short && statusWords.test(s) && progress.test(normal.replace(/ /g, /[一-龥]/.test(s) ? '' : ' '))
  const question = !poll && s.length <= 160 && normal.length >= 8 && request.test(s) && !check.test(s)
  return {
    poll,
    recap: short && recap.test(s),
    simplify: short && shorten.test(s),
    vague: short && vague.test(normal.replace(/ /g, /[一-龥]/.test(s) ? '' : ' ')),
    question,
  }
}

// Completion is evidence of a written response, never evidence of understanding.
export function response(row, agent) {
  const p = row.payload
  let text
  if (
    agent === 'Codex' &&
    row.type === 'response_item' &&
    p?.role === 'assistant' &&
    p?.phase === 'final_answer'
  ) {
    text = p.content
  } else if (agent === 'Claude' && row.type === 'assistant' && row.message?.stop_reason === 'end_turn') {
    text = row.message.content
  } else return
  if (Array.isArray(text))
    text = text
      .filter((b) => ['text', 'output_text'].includes(b?.type) && typeof b.text === 'string')
      .map((b) => b.text)
      .join(' ')
  if (typeof text !== 'string') return
  const body = text.trim()
  if (!body) return
  return {
    length: body.length,
    substantial: body.length >= 24 && !uncertainty.test(body.slice(0, 600)) && !/[?？]$/.test(body),
  }
}

export function totals(sessions) {
  const result = {
    followups: 0,
    returns: 0,
    busy: 0,
    resets: 0,
    afterBusy: 0,
    afterOthers: 0,
    matchedBusy: 0,
    matchedOthers: 0,
    checks: 0,
    priorAnswer: 0,
    renewed: 0,
    noEvidence: 0,
    resubmits: 0,
    fast: 0,
    repeatCount: 0,
    answeredRepeats: 0,
    scope: 0,
    retry: 0,
    pollRuns: 0,
    pollSessions: 0,
    vague: 0,
    vagueRuns: 0,
    simplify: 0,
    longReplies: 0,
    longThenSimplify: 0,
    switches: 0,
    adjacent: 0,
    samples: {},
    peak: 0,
    busyBlocks: 0,
    activeBlocks: 0,
  }
  const timeline = [],
    prevEvents = new Map()
  for (const [sid, s] of sessions.entries()) {
    s.events.forEach((e) => timeline.push({ ...e, sid, agent: s.agent }))
  }
  timeline.sort((a, b) => a.time - b.time)
  const recent = new Map(),
    blocks = new Map()
  let last
  const pollSessions = new Set()
  const sample = (key, e, other, extra = {}) => {
    const bucket = (result.samples[key] ??= [])
    bucket.push({ agent: e.agent, time: e.time, from: other.time, ...extra })
    if (key === 'busy') bucket.sort((a, b) => b.crossed - a.crossed)
    if (bucket.length > 3) bucket.pop()
  }
  for (const e of timeline) {
    const { sid, time } = e
    const block = Math.floor(time / (30 * minute))
    if (!blocks.has(block)) blocks.set(block, new Set())
    blocks.get(block).add(sid)
    if (last && time - last.time <= 5 * minute) {
      result.adjacent++
      if (last.sid !== sid) result.switches++
    }
    last = e
    for (const [id, t] of recent) if (time - t > 120 * minute) recent.delete(id)
    const prior = prevEvents.get(sid) || []
    const prev = prior.at(-1)
    recent.set(sid, time)
    if (prev) {
      result.followups++
      const gap = time - prev.time
      if (e.recap) result.resets++
      if (gap >= 5 * minute && gap <= 120 * minute) {
        result.returns++
        const crossed = [...recent.values()].filter((t) => t > prev.time && t < time).length
        if (crossed >= 3) {
          result.busy++
          if (e.recap) result.afterBusy++
          if (e.kind || e.recap) result.matchedBusy++
          sample('busy', e, prev, { crossed })
        } else {
          if (e.recap) result.afterOthers++
          if (e.kind || e.recap) result.matchedOthers++
        }
      }
      if (e.question && e.digest) {
        result.checks++
        const match = prior.findLast(
          (x) =>
            x.question &&
            x.digest === e.digest &&
            time - x.time >= minute &&
            time - x.time <= 24 * 60 * minute,
        )
        if (match) {
          result.renewed++
          if (match.reply?.substantial && match.reply.time >= match.time && match.reply.time <= time) {
            result.priorAnswer++
            sample('answer', e, match, { answerAt: match.reply.time })
          } else result.noEvidence++
        }
      }
      if (e.kind === 'scope') {
        result.scope++
        sample('scope', e, prev)
      }
      if (e.kind === 'broken' || e.kind === 'redo') {
        result.retry++
        sample('retry', e, prev)
      }
      if (e.kind === 'repeat') {
        result.repeatCount++
        if (prev.reply?.length && prev.reply.time <= time) result.answeredRepeats++
        else if (gap >= 0 && gap <= 10 * minute) {
          result.resubmits++
          if (gap < 20000) result.fast++
          sample('repeat', e, prev, { gap: Math.round(gap / 1000) })
        }
      }
      if (e.simplify) {
        result.simplify++
        sample('simplify', e, prev)
      }
      if (prev.reply?.length >= 600 && prev.reply.time <= time) {
        result.longReplies++
        if (e.simplify) {
          result.longThenSimplify++
          sample('short', e, prev, { length: prev.reply.length })
        }
      }
      if (e.vague) {
        sample('feedback', e, prev)
        result.vague++
        if (prev.vague && gap <= 30 * minute && prev.reply?.time <= time) {
          result.vagueRuns++
          sample('vague', e, prev)
        }
      }
      if (e.poll && prev.poll && gap <= 30 * minute) {
        result.pollRuns++
        pollSessions.add(sid)
        sample('poll', e, prev)
      }
    }
    if (e.recap && prev) sample('recap', e, prev)
    if (prior.length >= 12) prior.shift()
    prior.push(e)
    prevEvents.set(sid, prior)
  }
  result.pollSessions = pollSessions.size
  result.activeBlocks = blocks.size
  for (const ids of blocks.values()) {
    result.peak = Math.max(result.peak, ids.size)
    if (ids.size >= 4) result.busyBlocks++
  }
  return result
}
