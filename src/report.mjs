import { coachScript, coachStyle } from './workbench.mjs'
export const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + '%' : '—')
export const duration = (n) => Math.floor(n / 60) + 'h ' + String(n % 60).padStart(2, '0') + 'm'
const copy = {
  scope: [
    'Scope drift',
    '偏离要求',
    'Before editing, list the requested changes. Leave unrelated files and behavior alone.',
    '动手前列清改动范围，保留无关文件和行为。',
  ],
  broken: [
    'Still broken',
    '仍未解决',
    'Reproduce the failure first. After the fix, rerun the failing case and report what changed.',
    '先复现问题。修好后再跑一次原来的失败用例，说明哪里变了。',
  ],
  misread: [
    'Misunderstood',
    '理解偏差',
    'When two interpretations lead to different results, ask one specific question first.',
    '两种理解会导致不同结果时，先问一个具体问题。',
  ],
  redo: [
    'Do it again',
    '要求重做',
    'Show one small, testable example before applying a change to the entire batch.',
    '批量处理前，先展示一个可以验证的小样。',
  ],
  repeat: [
    'Repeated request',
    '重复指令',
    'If a request repeats, check the earlier result against each requirement before retrying.',
    '遇到重复请求，先逐项核对上一次结果，再决定如何重试。',
  ],
}
const mascot = `<svg viewBox="0 0 210 164" aria-hidden="true" class="robot">
<g stroke="#241f20" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<path fill="#ffcc55" d="M157 41l2-29 14 19 22-17-9 28 18 5-29 15Z"/>
<g transform="rotate(-7 100 90)"><path d="M93 55V24"/><circle cx="93" cy="18" r="10" fill="#fc532f"/>
<rect x="16" y="76" width="164" height="40" rx="9" fill="#ffc352"/>
<rect x="31" y="48" width="134" height="96" rx="24" fill="#241f20"/>
<rect x="31" y="41" width="134" height="96" rx="24" fill="#ff603b"/>
<rect x="47" y="58" width="102" height="49" rx="15" fill="#fff9e9"/>
<path d="M59 71l25 9m53-9-25 9"/><path d="M74 78v9m47-9v9" stroke-width="9"/>
<path d="M83 121h29m-15-5v10"/></g></g></svg>`
export function render(r, zh = false) {
  const t = (en, cn) => (zh ? cn : en)
  const rate = pct(r.flags, r.followups),
    peak = Math.max(...r.hours, 1)
  const lead = r.reasons[0],
    top = copy[lead.id]
  const titles = {
    broken: t('Your fix needed a fix.', '修完的 bug，又修了一次。'),
    scope: t('You asked for one thing.', '我就让你改这一处。'),
    misread: t('Lost in translation.', '又得从头解释一遍。'),
    redo: t('Take it from the top.', '再来一版。'),
    repeat: t('You said it twice.', '这句我刚才说过。'),
  }
  const summary = r.flags
    ? titles[lead.id]
    : r.prompts
      ? t('No obvious nudges.', '没有明显纠正信号。')
      : t('No prompts found.', '没找到符合条件的消息。')
  const tag = r.flags ? top[zh ? 1 : 0] : t('No signals', '暂无信号')
  const advice = r.flags
    ? top[zh ? 3 : 2]
    : t(
        'Try a longer time window. Short histories can hide patterns.',
        '试试更长时间范围，短期数据可能看不出规律。',
      )
  const metrics = [
    [r.prompts, t('Human prompts', '用户消息')],
    [r.sessions, t('Sessions', '会话数')],
    [duration(r.promptMinutes), t('Prompt activity ≈', '估算互动时间')],
    [r.timedTurns ? duration(r.responseMinutes) : '—', t('Response window ≈', '估算响应时间')],
  ]
  return `<!doctype html><html lang="${zh ? 'zh-CN' : 'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<title>Agent Roast • ${rate}</title>
<style>
*{box-sizing:border-box}body{background:#f8f4eb;color:#231f20;font:15px/1.45 system-ui,sans-serif;margin:0}main{max-width:1050px;margin:auto;padding:26px 32px 50px}header,.flex,.line{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{padding-bottom:19px;border-bottom:2px solid}header b{font:bold 23px/1 system-ui;letter-spacing:-1px}header b i{color:#eb461e;font-style:normal}
button{cursor:pointer;background:#231f20;color:white;font:bold 13px system-ui;border:0;border-radius:30px;padding:11px 19px}button:hover{background:#c63b19}
small,h3,.meta{font:700 12px/1.4 ui-monospace,monospace;letter-spacing:1px;text-transform:uppercase;margin:0}.meta{padding:6px 10px;border:1px solid;border-radius:6px}
.hero{display:grid;grid-template-columns:1fr 220px;align-items:center;padding:27px 0}
h1{font-size:clamp(25px,4.5vw,50px);line-height:1.13;letter-spacing:-.048em;margin:0 0 15px}
.big{display:flex;align-items:center;gap:22px}.big strong{font:bold clamp(58px,8vw,98px)/1 system-ui;color:#e44520;letter-spacing:-.085em}
.big p{max-width:270px;font-size:17px;margin:0}.robot{width:100%}
.metrics{display:grid;grid-template-columns:repeat(4,1fr);background:#252121;color:#fff9ef;padding:20px 0;border-radius:16px}
.metrics div{padding:0 25px;border-left:1px solid #594f4c}.metrics div:first-child{border:0}.metrics b{display:block;font-size:clamp(21px,3.2vw,32px);letter-spacing:-.04em}.metrics span{color:#eddfd5;font-size:14px}
.grid{display:grid;grid-template-columns:1.1fr 1fr;gap:18px;margin-top:18px}
article{background:#fffdf7;border:1px solid #d8d1c7;border-radius:16px;padding:22px}h3{margin:0 0 17px;font-size:13px}
.line{margin:12px 0;font-weight:600;font-size:14px}.line span{width:146px}.line b{width:26px;text-align:right}
.track{height:12px;background:#eee8df;border-radius:4px;flex:1;overflow:hidden}.track i{background:#ff6139;height:100%;display:block;border-radius:4px}
.agent{padding:8px 0 12px;border-bottom:1px solid #ddd6ca}.agent b{font-size:19px}.agent em{font-size:24px;font-weight:bold;font-style:normal}
.muted,footer{font-size:13px;color:#6c605a}.gold{background:#ffdc78;border-color:#ebc159;font-size:17px}.gold p{margin:8px 0}
.chart{display:flex;align-items:end;height:70px;gap:4px;margin:22px 0 5px}.chart i{flex:1;background:#292323;border-radius:3px 3px 0 0;min-height:2px}
details{margin-top:18px;border-top:1px solid #cfc6b9;padding:16px 0}summary{cursor:pointer;font-weight:bold}
footer{padding-top:10px}
@media(max-width:720px){main{padding:18px 15px}.grid{grid-template-columns:1fr}.hero{grid-template-columns:1fr 84px}.big{display:block}.big p{font-size:14px}.metrics{grid-template-columns:1fr 1fr;gap:10px 0}.metrics div{padding:0 15px}.metrics div:nth-child(3){border:0}.meta{display:none}.line span{width:128px}article{padding:16px}.robot{align-self:start}header b{font-size:20px}}
@media print{button{display:none}article,.metrics{break-inside:avoid}*{print-color-adjust:exact}}
${coachStyle}
</style><main><header><b>Agent Roast<i>✷</i></b><div class="flex"><span class="meta">${r.demo ? 'DEMO · ' : ''}${r.days} ${t('days', '天')} / ${t('local', '本地')}</span><button id="card">${t('Save share card ↓', '保存分享卡片 ↓')}</button></div></header>
<div class="hero"><div><h1>${summary}</h1><div class="big"><strong>${rate}</strong><p>${t(`<b>${r.flags} of ${r.followups} follow-ups</b> looked like a correction or retry.`, `在 ${r.followups} 条后续消息中，<b>${r.flags} 条</b>像是在纠正或要求重试。`)}</p></div></div>${mascot}</div>
<section class="metrics">${metrics.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</section>
<section id="coach"></section>
<section class="grid">
<article><h3>01 / ${t('Why you stepped in', '纠正信号分布')}</h3>
${r.reasons.map((x) => `<div class="line"><span>${copy[x.id][zh ? 1 : 0]}</span><div class="track"><i style="width:${(100 * x.count) / (lead.count || 1)}%"></i></div><b>${x.count}</b></div>`).join('')}</article>
<article><h3>02 / ${t('Signals by agent', '各助手的纠正信号')}</h3>
${r.byAgent.map((a) => `<div class="agent flex"><div><b>${a.agent === 'Claude' ? 'Claude Code' : 'Codex'}</b><div class="muted">${a.flags} / ${a.followups} ${t('follow-ups', '条后续消息')}</div></div><em>${pct(a.flags, a.followups)}</em></div>`).join('')}
<p class="muted">${t('Different tasks and histories can skew the comparison.', '任务难度、记录覆盖范围都可能影响比较。')}</p></article>
<article class="gold"><h3>03 / ${t('One change to try', '下次可以这样做')}</h3><b>${tag}</b><p>${advice}</p></article>
<article><h3>04 / ${t('Prompts by local hour', '本地时间的消息分布')}</h3><div class="chart">${r.hours.map((n, i) => `<i title="${i}h · ${n}" style="height:${(n * 100) / peak}%;${n === peak ? 'background:#f3522d' : ''}"></i>`).join('')}</div><div class="flex muted"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></article>
</section>
<details><summary>${t('Most corrections by session · methodology', '纠正最多的会话 · 统计口径')}</summary>
${r.hotspots.map((h) => `<p>#${h.number} · ${h.agent} · ${h.flags} / ${h.prompts - 1} ${t('follow-ups flagged', '条后续消息命中')}</p>`).join('')}
<p>${t('English and Chinese phrase rules plus consecutive repeats. Each session starts with an unscored prompt. Prompt activity merges gaps up to five minutes and adds a one-minute tail. Response windows use recorded endings within an hour, capped at the next prompt. The two estimates overlap.', '中英文关键词和相邻重复匹配。会话首句不计入分母。互动时间合并不超过五分钟的间隔，末条加一分钟。响应区间取一小时内记录到的结束点，最晚截到下一条消息。两项估算有重叠。')}</p>
<p>${r.timedTurns} / ${r.prompts} ${t('turns timed', '轮有结束时间')} · ${r.stats.files} files · ${r.stats.excluded} excluded · ${r.stats.unreadable} unreadable · ${r.stats.malformed} malformed · ${r.stats.oversized} oversized</p></details>
<footer>${r.demo ? t('Synthetic demo', '合成演示') + ' · ' : ''}${t('Heuristic signals. No conversation text in this report.', '启发式估算，报告不含对话原文。')} · github.com/ManagerZhang10/agent-roast</footer>
<script>
${coachScript}
mountCoach(document.getElementById('coach'),${JSON.stringify(r.coach ?? {}).replaceAll('<', '\\u003c')},${zh})
document.getElementById('card').onclick=async()=>{
 const c=document.createElement('canvas'); c.width=1200;c.height=630
 const g=c.getContext('2d')
 g.fillStyle='#f8f4eb';g.fillRect(0,0,1200,630)
 function label(str,y,size,color='#241f20'){g.fillStyle=color;g.font='bold '+size+'px system-ui';g.fillText(str,70,y,1060)}
 label('Agent Roast ✷  /  ${r.demo ? 'DEMO · ' : ''}${r.days} ${t('DAYS', '天')}',96,34)
 label('${rate}',317,189,'#e44520')
 label('${t(`${r.flags} of ${r.followups} follow-ups looked like corrections or retries.`, `${r.followups} 条后续消息里，${r.flags} 条像是在纠正或要求重试。`)}',409,43)
 label('${summary}  /  ${tag}',478,34)
 const robot=new Image()
 const svg=document.querySelector('.robot').cloneNode(true)
 svg.setAttribute('xmlns','http://www.w3.org/2000/svg')
 svg.setAttribute('width','310')
 svg.setAttribute('height','242')
 robot.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML)
 try {await robot.decode();g.drawImage(robot,805,92,310,242)} catch{}
 label('github.com/ManagerZhang10/agent-roast  ·  ${t('Heuristic estimate', '启发式估算')}',565,26)
 const a=document.createElement('a');a.download='agent-roast.png';a.href=c.toDataURL();a.click()
}
</script></main></html>`
}
