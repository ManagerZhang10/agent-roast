import { plan, compose, skill, perspectives, reviewPrompt } from './plan.mjs'

// A single UTF-8 file in a stored ZIP. No dependency or network access in the report.
export function archive(content) {
  const enc = new TextEncoder(),
    name = enc.encode('agent-roast-coach/SKILL.md'),
    body = enc.encode(content)
  let crc = 0xffffffff
  for (const byte of body) {
    crc ^= byte
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  const start = 30 + name.length + body.length,
    size = 46 + name.length
  const out = new Uint8Array(start + size + 22),
    view = new DataView(out.buffer)
  const u16 = (n, x) => view.setUint16(n, x, true),
    u32 = (n, x) => view.setUint32(n, x, true)
  function header(n) {
    u16(n, 20)
    u16(n + 2, 0x800)
    u16(n + 8, 33)
    u32(n + 10, ~crc)
    u32(n + 14, body.length)
    u32(n + 18, body.length)
    u16(n + 22, name.length)
  }
  u32(0, 0x04034b50)
  header(4)
  out.set(name, 30)
  out.set(body, 30 + name.length)
  u32(start, 0x02014b50)
  u16(start + 4, 20)
  header(start + 6)
  out.set(name, start + 46)
  const end = start + size
  u32(end, 0x06054b50)
  u16(end + 8, 1)
  u16(end + 10, 1)
  u32(end + 12, size)
  u32(end + 16, start)
  return out
}

function mountCoach(root, c, zh, personal = false) {
  const t = (en, cn) => (zh ? cn : en),
    rows = plan(c, zh, personal)
  const q = (sel) => root.querySelector(sel)
  const presets = rows
    .slice(0, personal ? 2 : 3)
    .filter((x) => x.count > 0)
    .slice(0, 2)
  if (personal) presets.push(rows.find((x) => x.id === 'recall'))
  const item = (x) => {
    const selected = presets.includes(x)
    return `<div class="task"><label><input type="checkbox" value="${x.id}" ${selected ? 'checked' : ''}><span>${x.title}${x.count ? '' : ` <i>${t('Preventive', '预防')}</i>`}</span></label>
  <div class="proof">${x.evidence}</div>
  <details><summary>${t('Example & review', '看示例和复盘方法')}</summary><p>${x.example}</p><p>${x.review}</p></details></div>`
  }
  // Personal history stays in this panel. Exports are assembled solely from rules.
  const sample = c.samples?.busy?.[0]
  const stamp = sample ? new Date(sample.time + 28800000).toISOString() : ''
  const example =
    personal && sample
      ? `${stamp.slice(5, 10).replace('-', '/')} ${stamp.slice(11, 16)} 回到会话时，距上次发言 ${Math.round((sample.time - sample.from) / 60000)} 分钟，中间在 ${sample.crossed} 个其他会话发过消息。`
      : ''
  const comparison =
    personal && c.busy >= 10 && c.returns - c.busy >= 10
      ? `<div class="control-check"><b>切回来，是否更容易需要纠正？</b>中途在至少 3 个其他会话发过消息时，有 ${c.matchedBusy} / ${c.busy} 次回访命中纠正、重试或回顾信号。其余回访为 ${c.matchedOthers} / ${c.returns - c.busy} 次。任务类型可能不同，无法据此判断因果。</div>`
      : ''
  root.innerHTML = `<div class="coach-left">
  <div class="coach-top"><h2>${t('Habits to try this week', '这周试着改什么')}</h2><span class="coach-count"></span></div>
  ${!c.followups ? `<p>${t('Too little history. Pick preventive rules if useful.', '历史不足，可按需选用预防提醒。')}</p>` : ''}
  ${rows.slice(0, 3).map(item).join('')}
  <details class="more"><summary>${t('5 more habits', '再看 5 项待办')}</summary>${rows.slice(3).map(item).join('')}</details>
  </div><div class="coach-right">
   <div class="coach-top"><h2>${t('Your prompt', '交给我的 Agent')}</h2><div class="voice">
    <button data-tone="quiet" aria-pressed="false">${t('Quiet', '默默执行')}</button><button data-tone="gentle" aria-pressed="true">${t('Nudge', '轻声提醒')}</button></div></div>
   <div class="preview" tabindex="0"></div>
   <div class="buttons"><button class="copy-coach">${t('Copy prompt', '复制提示词')}</button><button class="save-coach">${t('Download Skill ↓', '下载 Skill ↓')}</button></div>
   <div class="helper" role="status" aria-live="polite"></div>
   <details class="how"><summary>${t('How to use it', '怎么用？')}</summary><p>${t('Paste the prompt into one chat. For reuse, unzip and review agent-roast-coach/SKILL.md before adding the folder to a supported agent. Nothing installs automatically.', '粘到当前对话里就能试。想长期用，解压并确认 agent-roast-coach/SKILL.md，再将整个文件夹放入支持 Skill 的助手目录。下载不会自动安装。')}</p></details>
  </div>
  <details class="review">
    <summary>${t('Ask your agent to review a conversation', '让 Agent 复盘一段对话')}</summary>
    ${comparison}
    <p>${t('Paste this into the conversation you want to review. No messages are attached or sent by this page.', '把下面的提示词粘到想复盘的那段对话中。页面不会读取或发送对话原文。')}</p>
    <div class="voice">${perspectives(zh)
      .map(([id, label]) => `<button data-review="${id}">${label}</button>`)
      .join('')}</div>
    <div class="review-text" tabindex="0"></div>
    <button class="copy-review">${t('Copy review prompt', '复制复盘提示词')}</button>
    <span role="status" class="review-status"></span>
  </details>
  <details class="sources"><summary>${t('How these suggestions work', '为什么推荐这些待办？')}</summary>
  ${example ? `<p>${example}</p>` : ''}
  <p>${t('We count distinct conversations with a message between turns, not open windows. Overlap can be productive. Counts are clues, never a measure of attention.', '按两条发言之间实际发过消息的其他会话去重，无法看到打开了多少窗口。并行工作可能很有效率，单凭切换次数无法推断是否分心。')}</p>
  <p>${t('Question matches use the same normalized wording within 12 previous messages in one chat, 1 min to 24 hours apart, with a final reply of 24+ characters. We try to exclude status checks, explicit verification and uncertain replies. A recorded reply may still be wrong.', '重问只查同会话前 12 条用户消息内，间隔 1 分钟到 24 小时、归一化后相同的候选问题。上次须有至少 24 个字符的最终文字答复。尽量排除进度询问、明确复核和不确定回答。收到答复也不保证问题已解决。')}</p>
  <p>${t('The remaining counts come from phrase matches. A preventive rule has no matches. Try one change for seven days, then review a real example.', '其余信号按短语或时间间隔匹配。标有“预防”的项目本期未命中。建议先试 1–3 项，七天后挑一次实际对话复盘。')}</p>
  </details>`
  let gentle = true,
    angle = 'open'
  const chosen = () => rows.filter((x) => q(`input[value="${x.id}"]`).checked)
  const preview = q('.preview'),
    copy = q('.copy-coach'),
    save = q('.save-coach'),
    note = q('.helper')
  const paint = () => {
    const picks = chosen()
    if (!picks.length && angle === 'focus') angle = 'open'
    q('[data-review="focus"]').disabled = !picks.length
    for (const btn of root.querySelectorAll('[data-review]'))
      btn.setAttribute('aria-pressed', String(btn.dataset.review === angle))
    q('.review-text').textContent = reviewPrompt(angle === 'focus' ? picks : [], zh, angle)
    q('.review-status').textContent = ''
    q('.coach-count').textContent = t(`${picks.length} selected`, `已选 ${picks.length} 项`)
    preview.textContent =
      compose(picks, zh, gentle) ||
      t('Select a habit to generate your prompt.', '勾选待办，即可生成提示词。')
    copy.disabled = save.disabled = !picks.length
    note.textContent = t(
      'Only your chosen rules are exported. No chat text or stats.',
      '只导出选中的规则，不包含原文和个人统计。',
    )
    for (const btn of root.querySelectorAll('[data-tone]'))
      btn.setAttribute('aria-pressed', String((btn.dataset.tone === 'gentle') === gentle))
  }
  root.onchange = paint
  for (const btn of root.querySelectorAll('[data-tone]'))
    btn.onclick = () => {
      gentle = btn.dataset.tone === 'gentle'
      paint()
    }
  for (const btn of root.querySelectorAll('[data-review]'))
    btn.onclick = () => {
      angle = btn.dataset.review
      paint()
    }
  copy.onclick = () =>
    copyText(
      preview,
      note,
      t('Copied. Paste it into your next message.', '已复制，粘到对话里即可试用。'),
    )
  q('.copy-review').onclick = () =>
    copyText(
      q('.review-text'),
      q('.review-status'),
      t('Copied. Paste into the chat to review.', '已复制，粘到要复盘的对话中。'),
    )
  async function copyText(source, status, message) {
    try {
      await navigator.clipboard.writeText(source.textContent)
      status.textContent = message
    } catch {
      const sel = window.getSelection()
      sel.selectAllChildren(source)
      status.textContent = t(
        'Text selected. Press ⌘C or Ctrl+C to copy.',
        '已选中文字，按 ⌘C 或 Ctrl+C 复制。',
      )
    }
  }
  save.onclick = () => {
    const url = URL.createObjectURL(
      new Blob([archive(skill(chosen(), zh, gentle))], { type: 'application/zip' }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download = 'agent-roast-coach.zip'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    note.textContent = t(
      'Unzip and review the Skill before installing.',
      '请解压并检查 SKILL.md，确认后再安装。',
    )
  }
  paint()
}

export const coachScript = [plan, compose, skill, perspectives, reviewPrompt, archive, mountCoach]
  .map((fn) => fn.toString())
  .join('\n')
export const coachStyle = `
#coach{--accent:var(--blue,#bd451e);--thin:var(--line,#e5dcd0);--soft:var(--sub,#71675d);display:grid;grid-template-columns:1.08fr 1fr;gap:0 28px;border:1px solid var(--thin);background:#fff;border-radius:18px;padding:22px 24px 0;margin:18px 0;color:var(--ink,#282229);font-size:14px;line-height:1.5}
#coach .coach-top,#coach .buttons{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
#coach .coach-top{min-height:34px}
#coach .coach-count{font-size:12px;color:var(--accent);background:var(--paper,#fff4ec);padding:4px 10px;border-radius:15px;font-weight:600}
#coach h2{letter-spacing:-.025em;font-size:19px;margin:0;font-weight:720}
#coach .task{padding:12px 0 10px;border-bottom:1px solid var(--thin)}
#coach .task label{cursor:pointer;font-size:15px;font-weight:650;display:flex;align-items:baseline;gap:9px}
#coach input{margin:0;width:17px;height:17px;accent-color:var(--accent);flex:none;align-self:flex-start;transform:translateY(3px);cursor:pointer}
#coach .proof,#coach .helper,#coach details p{font-size:13px;color:var(--soft);line-height:1.6;margin:4px 0 0}
#coach .proof,#coach .task details{margin-left:26px}
#coach details{margin:0;padding:0;border:0}
#coach details summary{cursor:pointer;color:var(--accent);font-size:12px;font-weight:550;width:fit-content;margin-top:4px}
#coach .task summary{color:var(--soft)}
#coach .more>summary{font-size:13px;margin-top:12px}
#coach .task i{display:inline-block;font:600 11px system-ui;border-radius:5px;background:#fff0d7;color:#965019;padding:2px 5px;vertical-align:2px;margin-left:4px}
#coach .coach-left,#coach .coach-right{min-width:0}
#coach .coach-right{background:var(--tint,#fff4e1);border-radius:13px;padding:17px 19px;align-self:start;overflow-wrap:anywhere}
#coach .voice{display:flex;border-radius:9px;background:#0000000b;padding:3px}
#coach button{font:600 13px/1.5 system-ui;border-radius:9px;background:var(--accent);color:white;padding:10px 16px;border:1px solid transparent}
#coach button:disabled{opacity:.45;cursor:default}
#coach button:enabled:hover,#coach summary:hover{filter:brightness(.85)}
#coach .voice button{background:transparent;color:var(--soft);font-size:12px;padding:4px 9px;border-radius:7px}
#coach .voice button[aria-pressed=true]{background:white;color:var(--ink,#282229);box-shadow:0 1px 4px #2221}
#coach .preview{white-space:pre-wrap;margin:14px 0 18px;font-size:14px;line-height:1.8;user-select:text}
#coach .buttons{justify-content:start;gap:9px}
#coach .buttons button{flex:1}
#coach .buttons .save-coach{background:#fff;color:var(--ink,#282229);border-color:#0002}
#coach .helper{margin-top:10px;font-size:12px}
#coach .review{grid-column:1/-1;border-top:1px solid var(--thin);padding:13px 0;margin-top:17px}
#coach .review summary{font-size:14px;margin:0}
#coach .review .voice{width:fit-content;max-width:100%;flex-wrap:wrap;gap:3px;margin:11px 0}
#coach .review-text{white-space:pre-wrap;line-height:1.8;margin-bottom:12px;max-width:830px}
#coach .review-status{color:var(--soft);font-size:12px;margin:0 8px}
#coach .control-check{background:var(--paper,#f7f7f3);border-radius:10px;padding:12px 15px;margin:12px 0;font-size:13px;line-height:1.65}
#coach .control-check b{display:block;margin-bottom:2px}
#coach .sources{grid-column:1/-1;border-top:1px solid var(--thin);margin-top:0;padding:11px 0}
#coach .sources>summary{color:var(--soft);margin:0}
#coach .sources p{margin:8px 0}
@media(max-width:840px){#coach{grid-template-columns:1fr;padding:16px 16px 0;gap:17px}#coach .sources,#coach .review{margin-top:0}#coach .review{padding-bottom:0}}
@media(max-width:500px){#coach{padding:13px 12px 0;gap:14px}#coach .coach-right{padding:13px}#coach h2{font-size:17px}#coach .buttons button{padding:10px 6px;min-width:90px}#coach .task label{font-size:14px}#coach .voice button{padding:4px 6px}#coach .preview{line-height:1.65}}
@media print{#coach .buttons,#coach .voice,#coach .helper{display:none}}
`
