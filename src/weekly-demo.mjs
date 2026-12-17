// Handwritten reenactments of editing decisions. No log reader or source transcripts.
// Dates and identities are omitted. Numeric examples are illustrative.
export function writerDemo(zh = false) {
  const t = (cn, en) => (zh ? cn : en)
  const line = (speaker) => (cn, en) => ({ speaker, text: t(cn, en) })
  const you = line('you'),
    agent = line('agent'),
    draft = line('draft'),
    revision = line('revision'),
    note = line('note')
  const example = t('数字示意', 'Illustrative figures')
  const weeks = [
    {
      theme: t(
        '周报改图 · 一张折线图，怎么把涨跌画反了？',
        'Chart review · Why did a decline look like a gain?',
      ),
      items: [
        {
          key: 'baseline',
          slot: 'humanWin',
          source: example,
          title: t('我记得退步了，怎么图上还涨了？', 'I remember a drop. Why is the line going up?'),
          lines: [
            draft('早期版 60% → 本周 70%　↑10 个百分点', 'Earlier build 60% → This week 70%　↑ 10 pts'),
            you(
              '等一下，这项我记得有损失。你最后这个点，跟上周交的那版比了吗？',
              'Wait, we lost ground on this one. Does the last segment compare against what we shipped last week?',
            ),
            agent(
              '上周交付的点漏了，连到更早的一版了。还有一项只在最后一个点剔除了，前面得一起重算。',
              'I skipped last week’s release and drew the line from an older build. I also excluded one check only at the last point. I’ll recalculate both.',
            ),
            revision('上周版 80% → 本周 70%　↓10 个百分点', 'Last week 80% → This week 70%　↓ 10 pts'),
          ],
          reason: t(
            '本周的数没变。换回周报真正要比的起点，结论就反过来了。',
            'The current score stayed the same. Restoring the missing comparison changed the conclusion.',
          ),
          action: t('先核对折线最后两点的版本', 'Name the last two points'),
          habit: t(
            '图上的趋势和记忆相反时，先看倒数第二个点。它是上周实际交付的版本吗？',
            'When the chart surprises you, point to the second-to-last dot. Check which version actually shipped.',
          ),
          say: t(
            '你先别重画。把最后两个点各是哪一版、各算了哪些项列给我看。',
            'Hold the redraw. Show me the build and the checks counted at each of the last two points.',
          ),
          rule: t(
            '写周环比前，核对两次实际交付的版本和计分项。口径不同就用相同项目重算，无法对齐时标明不可比。',
            'Before reporting a weekly change, identify both shipped versions and the checks included. Recompute on common criteria or mark the figures incomparable.',
          ),
          check: t(
            '下次看图，能直接读出跟哪一版比、差多少吗？',
            'Can you name the comparison build and the change just from the chart?',
          ),
        },
        {
          key: 'net',
          slot: 'agentWin',
          source: example,
          title: t('净少 2 个，怎么能列出 8 个新问题？', 'Down by 2, yet 8 new failures?'),
          lines: [
            you(
              '合计这行才少了 2 个通过，右边怎么又多了 8 个问题？',
              'The total says two fewer passed. How did we get eight new failures in the next column?',
            ),
            agent(
              '有 6 个从不通过变成通过，另有 8 个从通过变成不通过。左边算 6 − 8，右边只拆那 8 个。',
              'Six went from fail to pass. Eight went the other way. The total is 6 − 8. The breakdown covers just the eight.',
            ),
            you(
              '懂了。这个例子放详情页，截图恢复短版，那行灰字去掉。',
              'Got it. Put that example on the details page. Use the short screenshot again, without the grey line.',
            ),
            revision(
              '周报保留简表，详情页用合计行演算。',
              'A compact table in the report, with a worked example on the details page.',
            ),
          ],
          reason: t(
            '一句算式把两列的关系讲清楚了。周报里的图也不用塞下整段解释。',
            'One calculation explains why the two columns differ. The report can keep its compact table.',
          ),
          action: t('拿合计行演算一次', 'Work through the totals'),
          habit: t(
            '看到两列对不上，挑同一行分别问“这列数的是谁”。',
            'Pick one row and ask which cases each column counts.',
          ),
          say: t(
            '就拿合计那行，把变好、变差和净变化算一遍。解释放详情页。',
            'Use the total row to show recoveries, regressions and net change. Put the calculation in the details.',
          ),
          rule: t(
            '表中同时出现净变化和新增问题时，用同一批样本演算一行。周报简表标清列名，完整算式放在详情页。',
            'When a table shows net change and new failures, work one row using matched cases. Label the columns in the report and put the arithmetic in the details.',
          ),
          check: t(
            '读者能不能解释为什么新增问题可以多于净减少量？',
            'Can a reader explain why regressions can exceed the net drop?',
          ),
        },
        {
          key: 'brief',
          slot: 'humanGap',
          title: t('只说“照旧图加个点”，漏了跟谁比', '“Add a dot” left the comparison open'),
          lines: [
            you(
              '上面那张图照这个样子做，标题不用了，最新结果加个点。',
              'Use the old chart style, drop the title and add a dot for the new result.',
            ),
            note(
              '沿用了旧图的横轴。最近一次交付没有单独标出来。',
              'The old horizontal axis had no separate point for last week’s release.',
            ),
            you('就选跟上周交付比的那种。', 'Use the option that compares against last week’s release.'),
          ],
          reason: t(
            '示意图说清了样式。要回答哪一个问题，直到选重画方案时才说得最清楚。',
            'The reference settled the style. The comparison became explicit only when choosing a redraw.',
          ),
          action: t('发参考图时说清沿用哪部分', 'Say what to reuse'),
          habit: t(
            '贴旧图后加半句话，点出这期读者要比较的两样东西。',
            'Add a short note about the two things the reader should compare.',
          ),
          say: t(
            '沿用配色和排版。横轴按实际交付重排，最后两点是上周和本周。',
            'Reuse the colors and layout. Rebuild the axis from releases and end with last week and this week.',
          ),
          rule: t(
            '收到参考图时区分样式和数据。先按当前问题核对横轴和比较对象，旧图缺关键版本时指出来。',
            'Treat style and data separately in a reference chart. Check the axis against the current question and flag missing releases.',
          ),
          check: t(
            '只看第一条改图要求，能选对比较对象吗？',
            'Would the first request alone identify the right comparison?',
          ),
        },
        {
          key: 'crop',
          slot: 'agentGap',
          title: t('表里有，贴进周报的图里却没有', 'The columns existed outside the screenshot'),
          lines: [
            you('这张怎么没有跟上周比？', 'Where’s the comparison with last week?'),
            agent('有的，表格靠右的几列就是。', 'It’s there, in the columns on the right.'),
            you(
              '我看的就是周报里的这张。你看，右边已经到头了。',
              'Look at the image in the report. That’s the right edge.',
            ),
            agent(
              '有一行名称太长，撑宽了整张表，对比列截掉了。我让它换行，重截后换回周报了。',
              'One long label stretched the table past the crop. I wrapped it and replaced the screenshot.',
            ),
          ],
          reason: t(
            '第一次答的是源表里有什么。读者看到的是另一份东西，右边几列已经被裁掉了。',
            'The first answer described the source. The reader saw a cropped copy.',
          ),
          action: t('验收贴进正文的那张图', 'Inspect the embedded image'),
          habit: t(
            '报显示问题时圈出截图的边缘，说清自己看的位置。',
            'When reporting a display issue, point to the edge of the image you see.',
          ),
          say: t(
            '打开正文里的成图，读一下最右一列的表头和最后一行。',
            'Open the embedded image and read the rightmost header and the last row back to me.',
          ),
          rule: t(
            '有人说图里缺内容时，先查看交付文档中的成图，核对最右列和末行。只能查看源表时说明限制，不要断言读者能看到。',
            'If a reader reports missing content, inspect the embedded image, including its last column and row. If only the source is available, say so and leave visibility unconfirmed.',
          ),
          check: t(
            '不用打开源表，能在正文里看到对比列吗？',
            'Are the comparison columns visible without opening the source?',
          ),
        },
      ],
    },
    {
      theme: t(
        '周报批注 · 哪些进展能写进第一段？',
        'Margin notes · What belongs in the opening paragraph?',
      ),
      items: [
        {
          key: 'outcome',
          slot: 'humanWin',
          title: t('把“方案谈妥了”追问到“效果变好了吗”', 'We agreed on a method. Did results improve?'),
          lines: [
            draft(
              '本周进展　各方已对齐评估方案，建好了评测集。',
              'Progress　The teams agreed on a method and built an evaluation set.',
            ),
            you(
              '这条放在核心进展里，我还是说不出来有多大进步。最终要看的是，自动判断跟人判断差多少。',
              'If I put that at the top, I still can’t say how much better we got. How close are the automated decisions to human ones?',
            ),
            agent(
              '这周能说清的是，终于能按同一套标准逐项量出差距了。建议把差距列出来，效果提升还拿不出证据。',
              'We can finally measure each gap on a common scale. I’d show those gaps. We don’t have evidence of an improvement yet.',
            ),
          ],
          reason: t(
            '一句“最后要看什么”，把本周建好的工具和它还没解决的问题分开了。',
            'Naming the end goal separated the new measurement tool from the problem still open.',
          ),
          action: t('给进展补上验收问题', 'Ask what would count as progress'),
          habit: t(
            '念完第一条总结，追问一句“所以这周能多回答什么了？”',
            'Read the first bullet and ask what you can answer now that you couldn’t last week.',
          ),
          say: t(
            '这里先说这周终于能量出什么。效果有没有改善，另起一句说依据。',
            'Lead with what we can now measure. Give the evidence for any improvement separately.',
          ),
          rule: t(
            '总结进度时分清建成的工具、测到的差距和已经验证的改善。只有测量能力变化时，明确效果仍待验证。',
            'Separate tools built, gaps measured and improvements verified. If only the measurement changed, label the effect as unverified.',
          ),
          check: t(
            '删掉“已对齐”和“已完成”，还能读出这周的产出吗？',
            'Does the bullet still convey a result after removing “aligned” and “completed”?',
          ),
        },
        {
          key: 'attribution',
          slot: 'agentWin',
          title: t('没看到收益，就能写“完全没用”吗？', 'Does no clear gain mean no effect?'),
          lines: [
            you(
              '改提示词这一段，我看不出收益。是不是可以说完全没用？',
              'I can’t see a gain from the prompt edit. Can we say it did nothing?',
            ),
            agent(
              '这里有两种改动。要看提示词的贡献，先固定模型，只比新旧提示词。换模型的结果得另列。',
              'Two things changed. To check the prompt, hold the model fixed and compare both prompts. Show the model change separately.',
            ),
            note(
              '在当前这组可比结果里，暂时看不出改提示词带来稳定提升。',
              'The comparable results so far don’t establish a consistent gain from the prompt edit.',
            ),
          ],
          reason: t(
            '把变化拆开后，周报能说清这次测到了什么，也保留了结论的适用范围。',
            'Separating the changes bounds the conclusion to what this comparison can show.',
          ),
          action: t('一次只归因一个改动', 'Isolate one change at a time'),
          habit: t(
            '想写“是它带来的”时，先找一组只有它发生变化的结果。',
            'Before crediting a change, find a comparison in which only that factor moved.',
          ),
          say: t(
            '给我两行对照。一行只改提示词，一行只换模型。缺哪一行就留空。',
            'Show one comparison for the prompt alone and one for the model alone. Leave missing comparisons blank.',
          ),
          rule: t(
            '解释实验收益前先列出改动和对照。缺少单独对照时写明无法归因，结论限定在已测条件内。',
            'List the changes and controls before attributing gains. Flag missing controls and limit conclusions to the conditions tested.',
          ),
          check: t(
            '读者能指出支持这句归因的两行数据吗？',
            'Can the reader point to the two rows supporting the claim?',
          ),
        },
        {
          key: 'density',
          slot: 'humanGap',
          title: t(
            '说要 HTML，结果每张图都成了小作文',
            'I asked for HTML and got an essay in each figure',
          ),
          lines: [
            draft(
              '配图里连背景、步骤和细节说明都铺开了。',
              'The figure included background, steps and detailed explanations.',
            ),
            you(
              '我说用 HTML，是为了能排文字、插图片。这张放进周报，光读字就够累了。留下最关键的结论就好。',
              'I wanted HTML so we could mix text and images. This is a lot to read inside a report. Keep the key point.',
            ),
            agent(
              '已换上精简图，重新打开文档检查了显示效果。',
              'I replaced the figures with shorter versions and checked the document again.',
            ),
          ],
          reason: t(
            '指定制作方式，仍然给图上该放多少字留了很大的解释空间。',
            'A file format leaves plenty of room for interpretation about how much to show.',
          ),
          action: t('先试排一张周报配图', 'Try one figure at report size'),
          habit: t(
            '批量出图前，先看它缩到正文宽度后读起来累不累。',
            'Review one figure at its final width before making the rest.',
          ),
          say: t(
            '先给我看一张放进正文的样子。图里只留必要标签，结论写在图外。',
            'Show one figure at report width first. Keep essential labels inside and put the takeaway in the text.',
          ),
          rule: t(
            '批量制作周报配图时先按正文宽度检查一张样图，删掉重复正文的段落，细节留在可展开的材料里。',
            'For a series of report figures, check one at its final width. Remove repeated prose and keep details in the supporting material.',
          ),
          check: t(
            '缩到文档宽度，还需要放大才能读完一段话吗？',
            'At document width, does any paragraph need zooming?',
          ),
        },
        {
          key: 'signature',
          slot: 'agentGap',
          title: t('给标题加了个署名，助手以为又有活了', 'A byline triggered the comment watcher'),
          lines: [
            you(
              '我边看边改，要补材料的地方放在括号里，你可以先准备。',
              'I’ll leave requests for supporting material in parentheses as I review. You can start gathering it.',
            ),
            draft('小节标题（作者署名）', 'Section title (by author)'),
            agent(
              '刚才把标题末尾的署名当成批注了。这条不用处理。',
              'I mistook the credit at the end of the heading for a request. There’s nothing to do here.',
            ),
          ],
          reason: t(
            '括号还会圈住人名、单位和注释。这里有一次误报，没证据表明正文被误改。',
            'Parentheses can hold credits, units or notes. The false alert is documented. An accidental edit isn’t.',
          ),
          action: t('给待办约定专用标记', 'Use a dedicated request marker'),
          habit: t(
            '把交给助手的事用“【待补】”开头，普通括号留给正文。',
            'Start requests with [TODO] and leave ordinary parentheses for prose.',
          ),
          say: t(
            '只处理我标了【待补】且内容完整的地方。标题、单位和署名原样留着。',
            'Act only on complete notes marked [TODO]. Leave headings, units and credits intact.',
          ),
          rule: t(
            '协作改稿时只执行带约定标记且意图完整的批注。普通括号、署名和未写完的批注都跳过。',
            'Act only on complete requests with the agreed marker. Skip ordinary parentheses, credits and unfinished comments.',
          ),
          check: t(
            '在标题旁加个括号，还会触发任务吗？',
            'Would adding a credit to a heading still trigger work?',
          ),
        },
      ],
    },
    {
      theme: t('周报定稿 · 哪些经验该写进 Skill？', 'Final edits · Which lessons belong in a Skill?'),
      items: [
        {
          key: 'edits',
          slot: 'humanWin',
          title: t('格式又跑偏了，这次连改稿对话一起翻', 'Look up the edits that shaped the template'),
          lines: [
            agent(
              '独立草稿建好了。几个小节有了数据，缺证据的地方先留着。',
              'The draft is ready. I filled the sections with data and left gaps for missing evidence.',
            ),
            you(
              '这个格式还是不对劲。把前两期定稿和当时我怎么让你改的都翻出来。反复改的地方，更新到写周报的 Skill 里。',
              'The format still feels off. Check the last two final reports and the edits I asked for. Put recurring corrections into the writing Skill.',
            ),
            agent(
              '我把反复提到的改法整理进了 Skill。现在改的是写作规则，这一版草稿还没重排。',
              'I updated the Skill with recurring edits. The current draft still has its original layout.',
            ),
          ],
          reason: t(
            '定稿只留下最终样子。改稿记录还解释了为什么要删字、换图，以及哪些地方必须等你定。',
            'A finished document shows the layout. Its revisions explain what got cut, why figures changed and where the writer kept control.',
          ),
          action: t('从重复批注里提炼规则', 'Turn repeated edits into rules'),
          habit: t(
            '又想说“上次就改过”时，找两处相似批注，提炼成一句下次能执行的要求。',
            'When a correction feels familiar, find a second instance and write one reusable instruction.',
          ),
          say: t(
            '对照最近两份定稿和我的批注。找出重复改过的地方，写成下周可以照做的规则，单次例外另列。',
            'Compare the last two final drafts with my comments. Turn recurring corrections into rules for next week and list exceptions separately.',
          ),
          rule: t(
            '提炼写作习惯时对照定稿与修改意见。只把反复出现且无冲突的要求列为长期规则，说明哪些只改了规则、哪些已应用到草稿。',
            'Compare final reports with revision requests. Promote only consistent recurring instructions and distinguish rule changes from edits already applied to the draft.',
          ),
          check: t(
            '下一期起草后，哪条批注终于不用再写了？',
            'Which comment can you skip on the next draft?',
          ),
        },
        {
          key: 'ratio',
          slot: 'agentWin',
          source: example,
          title: t('两个百分比一除，真能说追到九成了？', 'Can we really claim 90% of human agreement?'),
          lines: [
            you(
              '两个人给同一批题打分有 60% 一致，助手跟人有 54%。那周报能说已经追到人的九成了吗？',
              'Two reviewers agree 60% of the time. The assistant agrees with a reviewer 54% of the time. Can we say we’re at 90% of the human benchmark?',
            ),
            agent(
              '除法没错。但一个数来自单批题，另一个混了好几批。先拿同一批题对齐，还得看偶然猜中能占多少。',
              'The division works, but the first rate covers one batch and the other pools several. We need the same cases and a check on chance agreement.',
            ),
            note(
              '复核时改用共同样本，另看扣除偶然一致后的指标。“九成”缺少依据。',
              'The follow-up used shared cases and a chance-adjusted measure. The original claim was unsupported.',
            ),
          ],
          reason: t(
            '算术能算通，并不保证两列数能回答同一个问题。',
            'Each percentage had a different denominator. The ratio hid that difference.',
          ),
          action: t('先对齐样本，再写比例', 'Match the samples first'),
          habit: t(
            '两个百分比放在一起之前，给它们各写一行“在哪批数据上算的”。',
            'Label the sample behind each percentage before comparing them.',
          ),
          say: t(
            '先把两列都限制在同一批题上。顺手给我看一下只猜最常见答案能有多高。',
            'Restrict both columns to shared cases. Show how often guessing the most common answer would work.',
          ),
          rule: t(
            '比较一致率时核对样本交集、标签定义和类别分布。缺少可比数据时不写相对水平，报告还差哪组对照。',
            'Before comparing agreement rates, check shared cases, label definitions and class balance. With incompatible samples, identify the missing comparison and withhold the ratio.',
          ),
          check: t(
            '分子和分母来自同一批对象、同一种判法吗？',
            'Are the cases and the scoring rule the same on both sides?',
          ),
        },
        {
          key: 'holdout',
          slot: 'humanGap',
          title: t('问完最好成绩，才想起要报测试集', '“Best result” needed a dataset'),
          lines: [
            you(
              '先讲现在最好的结果，再说这个方案怎么选的，每一步分别贡献了多少。',
              'Start with the best result, then explain the choice and what each step contributed.',
            ),
            agent(
              '对照表已经放进草稿，用的是选方案时的开发集。',
              'I filled the draft tables from the development data used to choose the method.',
            ),
            you(
              '等会儿，测试集还没跑吗？要往周报上报的是测试集的结果。',
              'Wait, is the test run still pending? The report needs the test results.',
            ),
            revision(
              '方案定下后，助手用独立测试结果替换了这一节的数据。',
              'Once the method was fixed, the agent replaced the section’s figures with held-out results.',
            ),
          ],
          reason: t(
            '找最好的方案和汇报最终表现是两步。早一点点名交付口径，就知道哪些格先空着。',
            'Choosing a method and reporting its final performance use different data. The reporting rule determines which cells can be filled now.',
          ),
          action: t('起草时标出正式结果用哪批数据', 'Name the reporting dataset'),
          habit: t(
            '第一次要结果时，加上“哪批可以放进摘要”。',
            'When asking for a result, specify which data may be used in the summary.',
          ),
          say: t(
            '开发集只讲怎么选方案，摘要用独立测试集。还没跑的地方先写待测。',
            'Explain the selection on development data. Use held-out results in the summary and mark pending cells.',
          ),
          rule: t(
            '把选方案用的数据和最终验证数据分列。正式结果未出时保留待测标记，替换后检查摘要、正文和图表是否一致。',
            'Separate selection data from final evaluation. Mark pending results and check the summary, body and charts together after replacing them.',
          ),
          check: t(
            '摘要的数字能在正式结果表中直接找到吗？',
            'Can you find the summary value in the final results table?',
          ),
        },
        {
          key: 'exception',
          slot: 'agentGap',
          title: t('定稿偶尔多了一条，就能改长期上限吗？', 'One exception changed a standing limit'),
          lines: [
            draft(
              '批注要求摘要最多两条，有一期定稿实际留了三条。',
              'A comment asked for two bullets at most. One final report had three.',
            ),
            agent(
              '我按那份定稿把上限写成了三条。这是我自己做的选择，请你确认。',
              'I set the limit to three based on that report. That was my call. Please confirm.',
            ),
            note(
              '助手主动说出了这个假设。记录里还没有证据表明例外该变成默认值。',
              'The agent flagged its assumption. The exception was still unconfirmed as a default.',
            ),
          ],
          reason: t(
            '定稿可能为当周破例。直接改成长期规则，下一次也会跟着变。',
            'A one-week exception can affect every future draft once it becomes a saved rule.',
          ),
          action: t('把例外留在当期', 'Keep exceptions local'),
          habit: t(
            '看 Skill 变更时，专门检查数字上限和“每次都要”这类字眼。',
            'Check numeric limits and words like “always” when reviewing a Skill update.',
          ),
          say: t(
            '我明确说过的上限先保留。哪份定稿超出了，列给我看，先别改默认值。',
            'Keep the stated limit. Show me which report exceeded it before changing the default.',
          ),
          rule: t(
            '旧文档与明确要求冲突时，保留当前有效的明确要求，将差异标作待确认的例外。不要仅凭一次定稿修改长期规则。',
            'If an example conflicts with explicit instructions, keep the applicable instruction and flag the exception. A single draft cannot establish a new default.',
          ),
          check: t(
            '这条新默认值有明确授权，还是只出现过一次？',
            'Was the new default approved or just observed once?',
          ),
        },
      ],
    },
    {
      theme: t(
        '周报补表 · 数字填上去，别人能看懂、能接着改吗？',
        'Filling in tables · Can the next reader understand and edit them?',
      ),
      items: [
        {
          key: 'cell',
          slot: 'humanWin',
          title: t('既然没有标准答案，这格分数哪来的？', 'No answer key, yet this cell has a score?'),
          lines: [
            draft(
              '说明栏写着“没有参考文本”，旁边却有命中率。',
              'One cell said “no reference text”. Next to it sat a hit rate.',
            ),
            you(
              '那我就不明白了。如果没有参考答案，右边这个值是怎么算出来的？',
              'I’m missing something. Without an answer key, what did you score here?',
            ),
            agent(
              '没有标准写法，但每道题都标了应该做哪种操作。这里看的是操作选没选中，没评价整段文字。',
              'There’s no prescribed wording, but every case has a target action. This checks the action alone. The full response needs a separate review.',
            ),
            revision(
              '操作命中率　选中目标操作即算命中，允许同时选中其他操作。',
              'Action hit rate　Choosing the target counts as a hit even if other actions are selected.',
            ),
          ],
          reason: t(
            '只追一个格子，就发现标题藏着两个问题。判什么算对？多选了还算不算？',
            'One cell exposed two missing definitions. What counts as correct? Do extra selections count against it?',
          ),
          action: t('让一个格子讲清怎么得分', 'Define a hit in plain words'),
          habit: t(
            '看到“命中”“通过”这类列名，找一个边界例子试一下。',
            'Test a column called “hit” or “pass” with a borderline example.',
          ),
          say: t(
            '如果正确项和一个错误项都选了，这格算命中吗？把判定条件写到列名下面。',
            'If we select the right action and an extra one, is that a hit? Put the criterion below the header.',
          ),
          rule: t(
            '报告命中率时写清参考标签、判定条件和多选处理。不要把中间步骤的命中率当作最终效果。',
            'For hit rates, identify the reference label, success criterion and handling of extra selections. Keep intermediate accuracy distinct from final quality.',
          ),
          check: t(
            '给两位读者同一个多选例子，能判出同样结果吗？',
            'Would two readers score the same multi-selection example alike?',
          ),
        },
        {
          key: 'pending',
          slot: 'agentWin',
          title: t('批注只打了一个开头，助手没抢着改', 'The agent waited for the rest of a note'),
          lines: [
            draft('【@助手　】', '[@assistant　]'),
            agent(
              '这里刚多了一条空批注，看起来还没写完。等有具体内容了再处理。',
              'There’s a new empty mention. It looks unfinished. I’ll wait for the actual request.',
            ),
            note('这次没有把半条批注当成改稿指令。', 'The incomplete mention didn’t trigger an edit.'),
          ],
          reason: t(
            '协作时，人和助手可能同时盯着一个段落。留出打字时间，就不用猜作者下一句想说什么。',
            'A live document changes while someone is typing. Waiting avoids guessing the missing instruction.',
          ),
          action: t('等批注写完整再动手', 'Wait for complete comments'),
          habit: t(
            '写长批注时，把任务标记放到最后再加。',
            'For longer notes, add the request marker last.',
          ),
          say: t(
            '看到空批注先放着。等我写明改哪儿、改什么，再处理那一处。',
            'Leave empty comments alone. Wait until I specify the location and change, then edit only that part.',
          ),
          rule: t(
            '协作编辑时跳过空标记和半句话。写入前重读对应段落，若作者已修改则以最新版本为准，保留无关改动。',
            'Skip empty markers and incomplete instructions. Reread the target just before editing and preserve unrelated changes made by the author.',
          ),
          check: t(
            '只输入一个标记，正文会不会被提前改掉？',
            'Does typing a marker alone change the document?',
          ),
        },
        {
          key: 'editable',
          slot: 'humanGap',
          title: t(
            '两张表都做成图了，我还得改里面的数',
            'The tables were images. I still needed to edit them.',
          ),
          lines: [
            you(
              '我在文档里留了批注，照着把表补一下。',
              'I left notes in the document. Fill in the tables from those.',
            ),
            agent(
              '两张表的截图都准备好了，你看过我就贴。',
              'I have two table screenshots ready to insert after your review.',
            ),
            you(
              '表我还要自己改。直接放在正文里，能点进去编辑的那种。',
              'I still need to edit those cells. Put the tables directly in the document.',
            ),
            revision('正文换成了可以逐格修改的表格。', 'The report now has native, editable tables.'),
          ],
          reason: t(
            '上次为了展示选了截图，这次还在合写。补一个“我还要改”，交付形式就定了。',
            'A screenshot worked for presentation. This draft was still being co-edited. The next action determines the format.',
          ),
          action: t('先说明交付后还要做什么', 'Name the next edit'),
          habit: t(
            '要表格时顺带说明，后面是谁改、改哪一列。',
            'When requesting a table, say who will edit which column next.',
          ),
          say: t(
            '这张表我还要手填最后一列。请用文档原生表格，别贴截图。',
            'I’ll fill the last column myself. Insert a native table I can edit directly.',
          ),
          rule: t(
            '用户还要填数或多人合写时，优先交付可编辑表格。以前使用截图的做法只适用于展示需求，当前指令优先。',
            'Use native tables for ongoing edits or shared drafts. Follow the current request even when previous reports used screenshots for display.',
          ),
          check: t(
            '能直接点进最后一个单元格改数字吗？',
            'Can you click into the final cell and change a value?',
          ),
        },
        {
          key: 'missing',
          slot: 'agentGap',
          title: t('同一列有数也有空格，漏跑还是不适用？', 'A blank cell concealed a missing run'),
          lines: [
            draft(
              '实际请求抽样　方案甲有结果，方案乙一栏空白。',
              'Sampled requests　Method A had a result. Method B was blank.',
            ),
            you(
              '我说的实际抽样就是这一列。怎么这里没跑？',
              'This is the sample I meant. Why is the comparison missing here?',
            ),
            agent(
              '看过记录了。另一套方案只跑了常规测试，确实漏了这批。',
              'I checked the run history. The other method covered the standard tests and missed this sample.',
            ),
            revision(
              '补测后填入对应空格，作者先前删掉的备注没有加回去。',
              'The missing cells were filled after evaluation. Notes the writer had removed stayed out.',
            ),
          ],
          reason: t(
            '单独一个空格看不出是漏测、待出数，还是这项根本不适用。',
            'A bare blank can mean missing, pending or inapplicable. The reader had to ask which.',
          ),
          action: t('给空格写上原因', 'Label every blank'),
          habit: t(
            '读对照表时横着看一遍，尤其留意同一批数据下缺了哪一组。',
            'Read across each sample row to check for an absent comparison.',
          ),
          say: t(
            '先查空格对应的记录。没跑、在跑、不适用分开标，别把空格填成零。',
            'Check each blank against the run history. Mark it untested, pending or inapplicable. Keep zeros for actual results.',
          ),
          rule: t(
            '交付对照表前检查每个空格。根据记录标注原因，原因未知就写待核。补数只改目标单元格，不恢复作者删掉的内容。',
            'Check every empty comparison cell against the records. Mark unresolved cases as unknown. Fill only the relevant cells and preserve the author’s deletions.',
          ),
          check: t(
            '只看表格，能知道还差哪一次测试吗？',
            'Does the table alone tell you which test is missing?',
          ),
        },
      ],
    },
  ]
  // The walkthrough runs from the first report to the last. Local histories stay newest first.
  return {
    demo: true,
    weeks: weeks.map((week, i) => ({
      ...week,
      period: t('第 ' + (i + 1) + ' 期 / ' + weeks.length, 'Issue ' + (i + 1) + ' / ' + weeks.length),
    })),
  }
}
