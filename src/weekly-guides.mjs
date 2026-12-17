// These reusable actions are deliberately independent of the evidence they explain.
export function guides(zh = false) {
  const t = (en, cn) => (zh ? cn : en)
  const result = {}
  function put(key, slot, title, reason, habit, say, rule, check) {
    result[key] = { key, slot, title, reason, habit, say, rule, check }
  }
  put(
    'decision',
    'humanWin',
    t('Name the decision up front', '开头就说清要做的决定'),
    t(
      'A decision gives the writer a way to choose which facts belong in the first paragraph.',
      '说出读者要做的决定，助手才知道哪条事实值得放在第一句。',
    ),
    t('Start with the reader and one choice they need to make.', '动笔前先写“谁看完，要做什么决定”。'),
    t(
      'The team lead needs to make one call. Lead with a recommendation, two supporting facts and the biggest uncertainty.',
      '这份周报给负责人做决策用。先给建议，再给两条依据和一个还没确认的条件。',
    ),
    t(
      'For a decision brief, lead with the choice, evidence and uncertainty. If a key input is missing, say what would change the recommendation.',
      '写决策型周报时，把待定事项、建议和依据放在开头。证据不够时写清缺什么，别替读者拍板。',
    ),
    t('Can the reader identify the decision in ten seconds?', '读者看十秒，能说出待定事项吗？'),
  )
  put(
    'template',
    'humanWin',
    t('Give the writer a reusable example', '给一条能照着写的样例'),
    t(
      'One concrete line can convey the structure, level of detail and tone at once.',
      '一行样例能同时交代结构、语气和信息密度。',
    ),
    t(
      'Show one finished line, then name what must stay consistent.',
      '先写好一条，再指出整份周报要保持的格式。',
    ),
    t(
      'Use one line per item. For example, “Returns · down 4% · new labels reduced mistakes.” Follow the structure and use only this week’s facts.',
      '每项只写一行，格式参考“退货量｜下降 4%｜新标签减少错发”。只学结构，数字和原因按本周材料写。',
    ),
    t(
      'When given a sample, copy its structure and tone. Never treat sample names, dates or figures as source facts.',
      '收到样例时，沿用结构和语气。示例中的人名、日期和数字不能当成本周事实。',
    ),
    t(
      'Does the first draft follow the sample without copying its numbers?',
      '第一稿有没有照着格式写，又没抄样例数字？',
    ),
  )
  put(
    'verify',
    'agentWin',
    t('Check the numbers before writing', '先核对数字再下结论'),
    t(
      'The assistant reported a check and the user accepted the result. An explicit baseline makes the conclusion easier to audit.',
      '助手交代了核对过程，用户随后明确认可。把基准值写出来，读者就能自己验算。',
    ),
    t(
      'Keep the numerator, denominator and comparison period next to the metric.',
      '提供数字时顺手附上分子、分母和比较周期。',
    ),
    t(
      'Check the figures against the input first. Show the baseline and the calculation behind any change.',
      '先用原始数核算，再写变化。请保留比较基准和算式，区分百分比与百分点。',
    ),
    t(
      'Before reporting a change, verify the two baselines, units and calculation. Label percentage points separately from relative change. Flag incompatible periods.',
      '汇报变化前核对两期基数、单位和计算方式。分开标注百分点与相对增幅，口径不一致就提示不可直接比较。',
    ),
    t('Can a teammate reproduce the change from the report?', '同事能不能只看周报就复算出来？'),
  )
  put(
    'unknown',
    'agentWin',
    t('Keep missing information visible', '留住尚未确认的信息'),
    t(
      'The assistant named a missing fact instead of filling it in, and the user accepted that treatment.',
      '助手把未知项明确露出来，用户认可了这种处理。读者能看出哪些结论仍要等证据。',
    ),
    t(
      'Mark which inputs are confirmed and which are estimates.',
      '把确定的数据和还在等回复的部分分开交给助手。',
    ),
    t(
      'Keep uncertain items in a short “To confirm” section. Say which fact would settle each one.',
      '把缺信息的项单列为“待确认”，每项只写还缺哪条证据。',
    ),
    t(
      'In a status report, preserve uncertainty. Label missing owners, dates or figures as unconfirmed. Do not invent them to complete a table.',
      '整理进度时，缺负责人、日期或数字就写待确认。不要为了填满表格推测事实。',
    ),
    t('Did the final copy keep all unknowns visible?', '定稿有没有把待确认项误写成事实？'),
  )
  put(
    'audience',
    'humanGap',
    t('A new reader appeared after drafting', '写完才补充读者或渠道'),
    t(
      'A late audience cue can change length, vocabulary and what needs explaining. The destination may also have genuinely changed.',
      '渠道和读者会改变篇幅、措辞和要保留的背景。若读者中途确实换了，这是正常改稿。',
    ),
    t(
      'State the reader, channel and length before sharing the notes.',
      '贴材料前先说给谁看、发到哪、最多多长。',
    ),
    t(
      'This goes in the team chat. Use three short lines for progress, risks and the one request. Leave out the project history.',
      '这是发在工作群里的周报。只写进展、风险、需要协助的事，各一行，省略项目背景。',
    ),
    t(
      'If a writing task lacks an audience and it changes the output, state a reasonable audience assumption or ask one short question before drafting. Follow explicit changes immediately.',
      '写作前若读者信息缺失且会影响结构，先说明默认读者或只问一句。用户已给渠道和字数就直接照做。',
    ),
    t('Did the draft fit the intended channel on the first try?', '第一稿能不能直接放进目标渠道？'),
  )
  put(
    'feedback',
    'humanGap',
    t('A short rejection left the edit open', '一句“不太行”没说清改哪儿'),
    t(
      'A broad rejection leaves several possible edits. Earlier context may already contain the answer.',
      '“不行”可能指语气、信息密度或事实错误。先看前文有没有已经说过的标准。',
    ),
    t('Name one line to keep and one change a reader can see.', '一句说保留什么，一句说具体怎么改。'),
    t(
      'Keep the figures. Replace the generic opening with what changed for our customers this week.',
      '数据保留，把第一句套话换成本周客户实际遇到的变化。',
    ),
    t(
      'On vague feedback, first apply constraints already stated. If two materially different edits remain, show one sample sentence for each before rewriting the whole report.',
      '收到笼统反馈先复用已有标准。仍有两种截然不同的方向时，各给一句样例供选择，再改全文。',
    ),
    t('Was one round of feedback enough to agree on a direction?', '下一次能不能一轮就定下方向？'),
  )
  put(
    'status',
    'agentGap',
    t('A plan was reported as finished', '把计划写成了已完成'),
    t(
      'A completion claim was followed by a correction. Check the source and timeline before assigning fault.',
      '助手写了完成态，用户随后更正。要回看当时的证据，也要排除状态在两轮之间发生变化。',
    ),
    t(
      'Mark planned, in progress and verified work separately in the notes.',
      '给每项进展标清计划中、进行中或已验收。',
    ),
    t(
      'Separate planned and completed work. Keep target dates as targets. Only mark an item done when the notes include confirmation.',
      '把计划和完成分开。目标日期仍写“预计”，只有材料里有实际验收依据才能写“已完成”。',
    ),
    t(
      'Preserve the status and tense of each source item. Never turn a target date into a completion claim. If sources conflict, flag the conflict and leave the status open.',
      '写周报时逐项核对原文时态。预计日期不能当完成日期，计划不能写成成果。来源冲突时列出分歧，保留待确认。',
    ),
    t('Can every completed item be tied to a confirmation?', '每个“已完成”都能找到验收依据吗？'),
  )
  put(
    'scope',
    'agentGap',
    t('A requested boundary had to be restated', '已经说过的范围又要重申'),
    t(
      'A boundary appears before a response and again in a correction. Check whether it was missed or the task changed.',
      '答复前后都出现了范围限制。先核对助手是否漏掉旧约定，也可能是任务临时改变。',
    ),
    t(
      'Point to the editable section and one part to leave alone.',
      '点名需要改的段落和要原样保留的部分。',
    ),
    t(
      'Only revise the risk paragraph. Leave all dates and the rest of the report intact. Show just the revised paragraph.',
      '只改风险段。日期和其他段落原样保留，只给我看这一段的修订。',
    ),
    t(
      'Before a scoped edit, identify what must remain unchanged. Edit only the requested block and verify the diff before claiming other sections were preserved.',
      '局部改稿前明确不能动的内容。只改指定段落，交付前核对差异。没有核对就不能声称其他地方未动。',
    ),
    t('Were there any unrequested edits outside the target block?', '目标段落以外有没有多余改动？'),
  )
  return result
}

export function weeklyPrompt(cases, zh) {
  const intro = zh
    ? '只在相应场景执行以下约定。若与我当前明确的要求冲突，优先按本次要求处理。'
    : 'Apply these rules only when relevant. Follow my current explicit instructions if they differ.'
  return [intro, ...cases.map((c, i) => `${i + 1}. ${c.rule}`)].join('\n')
}
export function weeklySkill(cases, zh) {
  const title = zh ? '每周协作约定' : 'Weekly collaboration rules'
  const desc =
    (zh
      ? '在起草、编辑或核对工作报告时使用以下协作规则。'
      : 'Use when drafting, editing or checking status reports. ') +
    cases.map((c) => c.action).join(zh ? '。' : '. ')
  return `---\nname: agent-roast-coach\ndescription: ${JSON.stringify(desc)}\n---\n\n# ${title}\n\n${weeklyPrompt(cases, zh)}\n`
}
export function practice(items, zh) {
  const lines = [zh ? '# 下周练习单' : '# Practice for next week', '']
  for (const item of items)
    lines.push(
      '## ' + item.action,
      '',
      '- [ ] ' + item.habit,
      '',
      '> ' + item.say,
      '',
      item.check,
      '',
      zh ? '实际结果　________' : 'What happened  ________',
      '',
    )
  return lines.join('\n')
}
