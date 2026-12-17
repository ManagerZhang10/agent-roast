import { guides } from './weekly-guides.mjs'

// Handwritten fiction. Neither the CLI scanner nor a home directory is involved.
export function writerDemo(zh = false) {
  const t = (en, cn) => (zh ? cn : en)
  const library = guides(zh)
  function story(key, en, cn) {
    const [title, ...lines] = t(en, cn)
    const g = library[key]
    return {
      ...g,
      action: g.title,
      title,
      lines: lines.map((text, i) => ({ speaker: i % 2 ? 'agent' : 'you', text })),
    }
  }
  const weeks = [
    {
      period: '03/23 – 03/29',
      theme: t('Customer support · Weekend staffing', '客服周报 · 周末要不要增派人手'),
      items: [
        story(
          'decision',
          [
            'Give the lead a staffing decision',
            'The support lead needs to decide whether to add a Saturday shift. We had 42 open tickets last Saturday and 16 the week before.',
            'Saturday backlog grew from 16 to 42. Try one extra shift for a week and measure the queue at closing time.',
            'Keep that as the first line. Move the ticket breakdown to the end.',
          ],
          [
            '把“本周做了什么”换成“周六要不要加人”',
            '这份周报给客服主管看，他要决定周六加不加人。上周六积压 42 单，再前一周是 16 单。',
            '周六积压从 16 单升到 42 单，建议试加一个班次，一周后复查收班时的积压量。',
            '第一句就用这句。工单分类放最后。',
          ],
        ),
        story(
          'verify',
          [
            'Check the change in resolution rate',
            'Last week 72 of 100 tickets were resolved on first contact. This week it was 81 of 100. Is that up 9%?',
            'I checked the figures. The rate rose 9 percentage points, from 72% to 81%. The relative increase is 12.5%.',
            'Correct. Use percentage points in the summary.',
          ],
          [
            '把“提高 9%”校正为“提高 9 个百分点”',
            '上周 100 单里一次解决 72 单，这周是 81 单。写提高了 9% 对吗？',
            '核算过了，从 72% 到 81% 是提高 9 个百分点。相对增幅是 12.5%。',
            '对，摘要里就写提高 9 个百分点。',
          ],
        ),
        story(
          'audience',
          [
            'The chat limit came after the draft',
            'Turn the support notes into a weekly update.',
            'Here is the full report in six sections, starting with the history of the support queue.',
            'I forgot to say this goes in the all-hands chat. It has to fit in three lines.',
          ],
          [
            '长文写好了，才想起群里只放三行',
            '帮我把客服记录写成一份本周总结。',
            '我分成六节，先介绍工单队列的历史和三个服务渠道。',
            '我忘了说，发在全员群里，大家只看三行。',
          ],
        ),
        story(
          'status',
          [
            'A Friday target became a launch',
            'The new returns form is scheduled for Friday. Legal review is still pending.',
            'Shipped the new returns form on Friday.',
            'It has not launched. Friday is the target. We are waiting on legal.',
          ],
          [
            '把“计划周五上线”写成了“已上线”',
            '退货表单计划周五上线，法务还没审完。',
            '本周成果：新退货表单已于周五上线。',
            '还没上线。周五只是目标日期，法务还没签字。',
          ],
        ),
      ],
    },
    {
      period: '03/16 – 03/22',
      theme: t('Store operations · Stock alerts', '门店周报 · 缺货预警'),
      items: [
        story(
          'template',
          [
            'Make one line the template',
            'Use this format for every row. Example “North | stockout | reorder today”. Our actual note is East, two cartons left, delivery Monday.',
            'East | 2 cartons left | delivery Monday',
            'Use that format for the rest.',
          ],
          [
            '先写一行，让每家店按同一格式填',
            '按这个格式写，示例“北店｜断货｜今天补货”。实际记录是东店剩两箱，周一到货。',
            '东店｜剩 2 箱｜周一到货',
            '后面几家店也照这个格式。',
          ],
        ),
        story(
          'unknown',
          [
            'Leave the supplier date open',
            'The supplier promised a callback but gave no delivery date.',
            'Delivery date unconfirmed. Waiting for the supplier to confirm the dispatch slot.',
            'Good. Keep it under open questions.',
          ],
          [
            '供应商没给日期，就保留待确认',
            '供应商只说会回电，没有承诺送货日期。',
            '到货时间待确认，等供应商回复发车安排。',
            '很好，放在待确认里。',
          ],
        ),
        story(
          'feedback',
          [
            '“Try again” needed a specific edit',
            'Draft the opening paragraph.',
            'We continued to strengthen inventory management this week.',
            'Try again.',
            'Which part should change?',
            'Keep the stock counts. Drop the generic opening.',
          ],
          [
            '说完“重来”又补了一次修改标准',
            '写个门店库存周报的开头。',
            '本周我们持续强化库存管理能力。',
            '重来。',
            '具体想改哪一块？',
            '库存数保留，删掉第一句套话。',
          ],
        ),
        story(
          'scope',
          [
            'The editor rewrote the whole note',
            'Only change the stock alert. Keep the pricing section.',
            'I rewrote the stock alert and shortened the pricing section.',
            'I only asked for the stock alert. Restore the original prices.',
          ],
          [
            '只改缺货提示，价格段也被改了',
            '只改缺货提示，价格说明别动。',
            '我改写了缺货提示，顺便压缩了价格说明。',
            '我只让你改缺货提示，把价格段恢复原样。',
          ],
        ),
      ],
    },
    {
      period: '03/09 – 03/15',
      theme: t('Onboarding · A shorter first week', '入职周报 · 新人第一周'),
      items: [
        story(
          'decision',
          [
            'A specific choice for the mentor',
            'The mentor needs to decide which onboarding session to repeat. Six of eight hires asked about access.',
            'Repeat the access walkthrough first. Six of eight hires raised it.',
            'Yes, put that ahead of the attendance table.',
          ],
          [
            '先说导师要决定补讲哪一课',
            '这份周报给导师看，要决定补讲哪一课。8 位新人里有 6 位问了权限。',
            '建议优先补讲权限申请，8 人里有 6 人提到。',
            '对，写在出勤表前面。',
          ],
        ),
        story(
          'unknown',
          [
            'No imaginary owner',
            'The notes say someone will update the handbook. Who is it?',
            'Owner not confirmed. The notes identify a task but no assignee.',
            'Exactly. Keep it unassigned.',
          ],
          [
            '没在记录里找到负责人，就留空',
            '记录里说有人更新手册，负责人是谁？',
            '负责人尚未确认。原文只提到要更新手册，没指定人。',
            '对，先留空。',
          ],
        ),
        story(
          'feedback',
          [
            '“Too dry” needed an example',
            'Summarize the onboarding week.',
            'All training modules were delivered as scheduled.',
            'Too dry.',
            'What should I lead with?',
            'Use the question every new hire asked about access.',
          ],
          [
            '“太干了”之后，补了一个具体例子',
            '总结一下入职第一周。',
            '各项培训模块按计划交付。',
            '太干了。',
            '你想从什么地方讲起？',
            '用新人都在问的权限问题开头。',
          ],
        ),
        story(
          'status',
          [
            'Booked training is still upcoming',
            'Safety training is booked for next Monday.',
            'All new hires have completed safety training.',
            'They have not attended yet. Only the room is booked.',
          ],
          [
            '预订了培训室，周报却写成已培训',
            '已预订下周一的安全培训教室。',
            '所有新人均已完成安全培训。',
            '还没培训，只是订了教室。',
          ],
        ),
      ],
    },
    {
      period: '03/02 – 03/08',
      theme: t('Product launch · Beta invitations', '产品周报 · 内测邀请'),
      items: [
        story(
          'template',
          [
            'A format for every feature',
            'Use this example “Feature | change | evidence”. Search now supports tags. We tested 15 queries.',
            'Search | added tags | tested 15 queries',
            'Use that exact structure.',
          ],
          [
            '同一格式讲清每个功能',
            '按样例“功能｜变化｜验证”写。搜索加了标签，测了 15 条查询。',
            '搜索｜增加标签｜已测 15 条查询',
            '就按这个结构。',
          ],
        ),
        story(
          'verify',
          [
            'Make the denominator visible',
            'We sent 120 invitations and 30 people joined. Check the activation figure.',
            'I checked 30 divided by 120. That is 25% of invitees.',
            'Correct. Keep the two counts beside it.',
          ],
          [
            '激活率旁边保留了分母',
            '发出 120 份邀请，30 人加入，帮我核对激活率。',
            '核算后是 30 ÷ 120 = 25%，分母是受邀人数。',
            '对，两个数都留着。',
          ],
        ),
        story(
          'audience',
          [
            'An internal draft went external',
            'Draft a weekly beta summary.',
            'The internal summary lists team assignments and project codes.',
            'I forgot to mention this one is for customers. Remove the internal names.',
          ],
          [
            '内部汇报写完才说明要给客户看',
            '给我一份内测周报。',
            '内部版包括分工和项目代号。',
            '忘了说，这版要给客户看，去掉内部名字。',
          ],
        ),
        story(
          'scope',
          [
            'A title edit changed the date',
            'Only change the title. Leave the launch date alone.',
            'New title added. I moved the launch date forward by a day.',
            'I only asked you to change the title. The date is fixed.',
          ],
          [
            '只改标题，日期也被改动',
            '只改标题，发布日期不要动。',
            '标题已修改，发布日期我也提前了一天。',
            '我只让你改标题。日期是固定的。',
          ],
        ),
      ],
    },
  ]
  return { demo: true, weeks }
}
