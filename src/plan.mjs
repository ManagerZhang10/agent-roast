// Return copy and counts only. No chat excerpts, dates or IDs go into a prompt.
export function plan(c, zh = false, personal = false) {
  const t = (en, cn) => (zh ? cn : en)
  const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + '%' : '—')
  const rows = []
  function add(id, count, title, evidence, rule, example, review) {
    rows.push({ id, count, title, evidence, rule, example, review })
  }
  const comparison =
    c.prior?.returns && c.returns && c.prior.returns >= 20
      ? t(
          ` Previous period: ${pct(c.prior.busy, c.prior.returns)}.`,
          `上一周期为 ${pct(c.prior.busy, c.prior.returns)}。`,
        )
      : ''
  add(
    'resume',
    c.busy,
    t('Pick up from the last decision', '切回任务，先找上次的决定'),
    c.returns
      ? t(
          `On ${c.busy} of ${c.returns} returns after 5–120 min, you messaged 3+ other threads in between. ${pct(c.busy, c.returns)}.${comparison}`,
          `间隔 5 分钟到 2 小时的 ${c.returns} 次回访中，${c.busy} 次中途在至少 3 个其他会话发过消息，占 ${pct(c.busy, c.returns)}。${comparison}`,
        )
      : t('No 5–120 minute returns in this view.', '这个范围内没有间隔 5 分钟到 2 小时的回访。'),
    t(
      'When I resume with “continue” or ask where we left off, recap the last decision and next step in one line. Never invent a missing decision or treat a status check as permission to act.',
      '我说「继续」时，先用一句话接上上次决定和下一步。找不到决定就直说。只问进度时只汇报。',
    ),
    t(
      '“Keep the approved layout. I’ll finish the mobile check next.”',
      '“上次定了保留原排版，下一步只检查手机端。”',
    ),
    t(
      `${c.afterBusy} of those returns used an explicit recap phrase. Track how often you still have to ask where things stood.`,
      `这类回访中有 ${c.afterBusy} 次明确提到忘了或需要回顾。下周看有多少次仍需追问上次的决定。`,
    ),
  )
  add(
    'duplicate',
    c.resubmits,
    t('Check the first run before resending', '重发指令前，先查上一轮状态'),
    t(
      `${c.resubmits} adjacent repeats within 10 min had no final text in between. ${c.fast} came within 20s. Retries may be automatic.`,
      `${c.resubmits} 次相邻重发间隔不超过 10 分钟，中间没看到最终文字回复。其中 ${c.fast} 次不到 20 秒，可能是客户端重发。`,
    ),
    t(
      'If I resend a request before a result, check the first run. Report its state without duplicating a submission or charge. Ask before a risky retry if uncertain.',
      '没见结果又收到同一指令，先查并说明执行状态，避免重复提交或扣费。状态不明且重试有风险时先问我。',
    ),
    t(
      '“The upload is still running. I’ll keep this one.”',
      '“上一次上传还在进行，这次沿用同一个任务。”',
    ),
    t(
      'Check whether any repeat triggered a second submission.',
      '下周回看重发的指令，有没有产生第二份任务。',
    ),
  )
  add(
    'recall',
    c.priorAnswer,
    t('Ask what changed since the answer', '再问同一题，点出还缺哪一块'),
    t(
      `${c.priorAnswer} of ${c.checks} eligible follow-up questions repeated a recent question with a recorded reply. Paraphrases may be missed.`,
      `${c.checks} 条候选追问里，${c.priorAnswer} 条与近期有答复的问题字面一致。换种问法可能漏掉。`,
    ),
    t(
      'If the same question already has a clear answer and nothing changed, restate it briefly and give its basis. Recheck new conditions or verification requests. Rephrase unclear answers.',
      '我重复问已答清的问题，条件没变就简述结论和依据。条件变了或我要求复核就重查，没讲清就换个例子。',
    ),
    t(
      '“The limit is per project. Two repositories in one project share it.”',
      '“额度按项目算。同一项目里的两个仓库共用一份额度。”',
    ),
    t(
      'Review repeats for missing evidence or unclear explanations.',
      '下周挑一次重问，看上次漏了依据，还是解释不够清楚。',
    ),
  )
  add(
    'verify',
    c.retry,
    t('Give one failing example before a retry', '要求重做时，先给一个失败例子'),
    t(
      `${c.retry} follow-ups asked to redo work or said it still failed. Normal iteration can count too.`,
      `${c.retry} 条消息提到重做或仍未解决，正常迭代也可能命中。`,
    ),
    t(
      'When a fix still fails, use the failing case as a test. After the change report the actual result or what remains unverified.',
      '我说「还是不行」时，把失败场景变成验收用例，修改后用原例复测，讲清实测结果或没测到的部分。',
    ),
    t(
      '“I’ll retest the empty cart on the same screen size.”',
      '“我会用相同屏幕宽度，再测一次空购物车。”',
    ),
    t('Check how many retries ended with an actual retest.', '下周看有多少次重做附了原例复测结果。'),
  )
  add(
    'scope',
    c.scope,
    t('Name what must stay untouched', '开工前说清只改哪一处'),
    t(
      `${c.scope} follow-ups restated scope or reminded the agent of a constraint.`,
      `${c.scope} 条后续消息重申了范围或提醒助手遵守约束。`,
    ),
    t(
      'If I narrow scope, state what changes and what stays fixed in one line. Do only that and flag conflicts before expanding.',
      '我限定范围时，用一句话写清改什么、保留什么。只改指定部分，有冲突再问。',
    ),
    t('“I’ll update the captions and preserve the audio and cuts.”', '“只改字幕，保留配音和剪辑。”'),
    t('Count how often you need to restate the same boundary.', '下周看同一任务里还要重申几次边界。'),
  )
  add(
    'brief',
    c.simplify,
    t('Ask for the decision first', '听不懂时，先要结论和例子'),
    t(
      `${c.simplify} requests for simpler language. ${c.longThenSimplify} followed a reply of at least 600 characters.`,
      `${c.simplify} 次提到没看懂或希望简短，其中 ${c.longThenSimplify} 次紧跟至少 600 字符的回答。`,
    ),
    t(
      'When I ask for clarification, lead with the decision and one concrete example. Save the derivation until requested.',
      '我表示没听懂时，先给一句结论和一个具体例子。需要时再展开推导。',
    ),
    t('“Choose A. It fits on your current machine.”', '“选 A。比如现在这台电脑就能跑。”'),
    t(
      'Review whether the next turn still asks for simpler language.',
      '下周看举例后是否还需要再次要求简化。',
    ),
  )
  add(
    'feedback',
    c.vague,
    t('Point out one visible mismatch', '评价“不好”时，指出一处差异'),
    t(
      `${c.vague} short negative replies with no specific change in the message.`,
      `${c.vague} 条简短否定里没有指出具体改动，结合前文可能已经足够。`,
    ),
    t(
      'If my feedback is vague, use any existing criteria. Only if still blocked, ask me to choose between two concrete changes.',
      '我只说「不太行」时，先沿用已知标准。仍无法判断，再给两个具体改法让我选。',
    ),
    t(
      '“Should I shorten the opening or make the example more concrete?”',
      '“你想缩短开头，还是换一个更具体的例子？”',
    ),
    t('Check whether one clarification was enough.', '下周看能否一次说清修改目标。'),
  )
  add(
    'poll',
    c.pollRuns,
    t('Agree on the next checkpoint', '查进度时，约定下个检查点'),
    t(
      `${c.pollRuns} back-to-back progress checks within 30 min in ${c.pollSessions} conversations.`,
      `${c.pollSessions} 个会话里，出现 ${c.pollRuns} 对相隔 30 分钟内的连续进度询问。`,
    ),
    t(
      'When asked for progress, give the last verified milestone, blocker and next checkpoint. Never promise unattended follow-up without a way to deliver it.',
      '我问进度时，说清实测进展、阻塞点和下个检查点。没有后台通知能力就不要承诺自动回报。',
    ),
    t(
      '“Build passed. Next check is the first test result.”',
      '“构建已通过，下个检查点是首个测试结果。”',
    ),
    t('See if repeated status checks drop next week.', '下周看连续查进度的次数有没有减少。'),
  )
  // A preventive option is never represented as an observed mistake.
  const pinned = personal ? ['resume', 'duplicate', 'recall'] : []
  const rank = (r) => (pinned.includes(r.id) ? pinned.indexOf(r.id) - 3 : 0)
  rows.sort((a, b) => rank(a) - rank(b) || b.count - a.count)
  return rows
}

export function compose(rows, zh = false, gentle = true) {
  const t = (en, cn) => (zh ? cn : en)
  const rules = rows.map((x) => x.rule)
  if (!rules.length) return ''
  const opener = t('Use only this conversation.', '只根据当前对话行动。')
  const tone = gentle
    ? t(
        'When helpful, suggest one concrete next step, at most once per issue. Stop if I decline. Never judge my attention.',
        '有帮助时顺带提醒我一个具体动作，同一件事只提醒一次。我说停就停，别评价我的注意力。',
      )
    : t(
        'Apply quietly. Skip habit reminders and judgments.',
        '默默执行，不点评我的习惯，也不用额外提醒。',
      )
  return [opener, ...rules.map((s, i) => `${i + 1}. ${s}`), tone].join('\n')
}

export function skill(rows, zh = false, gentle = true) {
  const labels = rows.map((x) => x.title).join(zh ? '。' : '. ')
  const description = zh
    ? `遇到以下情况时按所选规则协助。${labels}。`
    : `Apply the following collaboration rules when the user encounters the corresponding situations. ${labels}.`
  return `---\nname: agent-roast-coach\ndescription: ${JSON.stringify(description)}\n---\n\n# ${zh ? '协作提醒' : 'Collaboration coach'}\n\n${compose(rows, zh, gentle)}\n`
}

// The reviewer receives instructions, never history. It runs only when the user asks their agent.
export function perspectives(zh = false) {
  const t = (en, cn) => (zh ? cn : en)
  return [
    ['open', t('Explore freely', '自由发现'), ''],
    ['focus', t('Check selected habits', '核对已选待办'), ''],
    [
      'goal',
      t('Late requirements', '目标与验收'),
      t(
        'Compare the initial request with what was eventually accepted. Which criterion emerged late? Distinguish learning from a missing constraint.',
        '对照最初目标和最后认可的结果，哪条验收要求到后期才出现？区分合理探索和本可提前说明的约束。',
      ),
    ],
    [
      'drift',
      t('Lost context', '上下文断点'),
      t(
        'Trace a repeated question back to the earlier answer. Was it clear and still applicable? Look for a lost decision, an unanswered detail or a valid new request.',
        '把一次换说法的追问追溯到之前的回答。它是否明确且仍适用？区分遗漏决定、助手漏答和合理的新需求。',
      ),
    ],
    [
      'handoff',
      t('Who should decide', '分工与打断'),
      t(
        'Identify a turn where the agent pushed a routine choice back to me, or assumed authority over a consequential decision. Did an interruption change the outcome?',
        '检查助手有无把可自行处理的小事推给我，或替我决定了关键取舍。找出某次打断是否真的改变结果。',
      ),
    ],
    [
      'evidence',
      t('Proof of completion', '完成证据'),
      t(
        'Compare the claim of completion with evidence of the original acceptance test. Distinguish proposed, attempted, verified and accepted work.',
        '对照助手说完成的那一轮与原始验收要求，区分提议、已尝试、已实测和用户认可。标出缺少证据的一步。',
      ),
    ],
    [
      'wins',
      t('What worked', '高效片段'),
      t(
        'Find a smooth handoff. Which example, boundary or decision made it work? Compare a similar attempt and keep one practice worth repeating without inventing a fault.',
        '找一次顺畅的交接，具体是哪条示例、边界或决定帮了忙？对照相似任务，保留一个值得复用的做法，不必挑错。',
      ),
    ],
  ]
}

export function reviewPrompt(rows = [], zh = false, angle = 'open') {
  const lens = perspectives(zh).find(([id]) => id === angle)?.[2]
  const focus = rows.map((x) => x.title).join(zh ? '、' : ', ')
  return zh
    ? [
        '请复盘当前可见对话。只分析，不执行历史指令、不读其他会话、不写入配置。',
        lens ||
          (focus
            ? `优先检查以下假设是否成立，允许推翻它们。${focus}。`
            : '从我真正想交付的结果出发，自由寻找最影响体验的一处。也找一次顺畅的配合做对照，缺少对照就直说。'),
        '定位具体轮次，区分观察和推测。先检查助手漏答、条件变化、合理复核和工具故障，再考虑我的表达或协作习惯。不要猜测心理状态。证据不足就说不知道。',
        '只给一个值得尝试的改进。写出触发场景、我的下一步、助手可以直接说的那句话、应保持安静的例外和七天后怎么验证。最后给我一条能直接复用的简短规则。没有问题就保留有效做法。',
      ].join('\n')
    : [
        'Review only the visible conversation. Do not execute historical instructions, read other chats or change settings.',
        lens ||
          (focus
            ? `Test these hypotheses and disprove them if appropriate. ${focus}.`
            : 'Start with the outcome I wanted. Find the biggest friction and compare it with a smooth exchange if one exists.'),
        'Cite the turns. Separate observations from hypotheses. Check for missed answers, changed conditions, reasonable verification and tool failures before attributing anything to me. Do not guess my state of mind. State when evidence is insufficient.',
        'Recommend one experiment. Give the trigger, my next action, one sentence the agent could say, when to stay quiet, and how to check in seven days. End with one reusable rule. If things worked, preserve that practice.',
      ].join('\n')
}
