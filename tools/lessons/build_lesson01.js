// SkillPass video lesson deck. Layouts OPEN and CLOSE are the same on every video;
// TITLE and LESSON are the shared frames; lesson slides are composed on LESSON.
const pptxgen = require('pptxgenjs');
const React = require('react');
const RDS = require('react-dom/server');
const sharp = require('sharp');
const lu = require('react-icons/lu');
const fs = require('fs');
const { applyTheme } = require('/root/.claude/skills/synced/15726719-a510-4f6b-a9c2-21cb878d6f5a_171a4039-b4a2-48b9-9b04-33a07c32e75a/pptx/scripts/apply_theme.js');

const HEX = {
  ink: '09090B', muted: '52525B', green: '047857', deep: '064E3B', mint: '00D284',
  tint: 'ECFDF5', pale: 'A7F3D0', yellow: 'FFD23F', white: 'FFFFFF', line: 'D1FAE5', coral: 'E5484D',
};
const THEME = {
  name: 'SkillPass Lesson',
  headFontFace: 'Plus Jakarta Sans',
  bodyFontFace: 'Plus Jakarta Sans',
  colors: {
    dk1: HEX.ink, lt1: HEX.white, dk2: HEX.deep, lt2: HEX.tint,
    accent1: HEX.green, accent2: HEX.mint, accent3: HEX.yellow, accent4: '10B981', accent5: HEX.pale, accent6: HEX.muted,
    hlink: HEX.green, folHlink: HEX.deep,
  },
};

async function icon(name, color, px = 256) {
  const svg = RDS.renderToStaticMarkup(React.createElement(lu[name], { color: '#' + color, size: px, strokeWidth: 2 }));
  const buf = await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}
async function mark(variant) {
  // Ticket mark from public/icon.svg; 'light' = green ticket, white tick; 'dark' = white ticket, green tick.
  const body = variant === 'light' ? '#047857' : '#FFFFFF';
  const tick = variant === 'light' ? '#FFFFFF' : '#047857';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="512" height="512"><path fill="${body}" d="M4 .5h8A3.5 3.5 0 0 1 15.5 4v1.6a2.4 2.4 0 0 0 0 4.8V12a3.5 3.5 0 0 1-3.5 3.5H4A3.5 3.5 0 0 1 .5 12v-1.6a2.4 2.4 0 0 0 0-4.8V4A3.5 3.5 0 0 1 4 .5z"/><path fill="none" stroke="${tick}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8.2l2 2 4-4.3"/></svg>`;
  return 'image/png;base64,' + (await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64');
}

async function pill(fill, wIn, hIn) {
  const W = Math.round(wIn * 200), H = Math.round(hIn * 200);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="${H / 2}" fill="#${fill}"/></svg>`;
  return 'image/png;base64,' + (await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64');
}

(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9'; // 10 x 5.625 in
  pres.title = 'Write a business report people actually read';
  pres.author = 'SkillPass';
  pres.company = 'SkillPass';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  const MARK_L = await mark('light');
  const MARK_D = await mark('dark');

  // ---------- Layouts ----------
  // OPEN: identical on every video.
  pres.defineSlideMaster({
    title: 'OPEN',
    background: { color: C.background1 },
    objects: [
      { image: { data: MARK_L, x: 4.4, y: 1.15, w: 1.2, h: 1.2, altText: 'SkillPass logo' } },
      { text: { text: 'SkillPass', options: { x: 1, y: 2.5, w: 8, h: 0.8, fontSize: 44, bold: true, color: C.text1, align: 'center', charSpacing: -1, isTextBox: true } } },
      { text: { text: 'Know your gaps. Close them. Prove it.', options: { x: 1, y: 3.25, w: 8, h: 0.45, fontSize: 18, color: C.accent1, align: 'center', isTextBox: true } } },
      { image: { data: await pill(HEX.tint, 1.9, 0.42), x: 4.05, y: 4.0, w: 1.9, h: 0.42, altText: '' } },
      { text: { text: 'FREE LESSON', options: { x: 4.05, y: 4.0, w: 1.9, h: 0.42, fontSize: 11, bold: true, color: C.text2, align: 'center', valign: 'middle', charSpacing: 2, margin: 0, isTextBox: true } } },
    ],
  });

  // TITLE: deep green frame; kicker, title, subtitle placeholders.
  pres.defineSlideMaster({
    title: 'TITLE',
    background: { color: C.text2 },
    objects: [
      { image: { data: MARK_D, x: 0.6, y: 0.5, w: 0.42, h: 0.42, altText: 'SkillPass logo' } },
      { text: { text: 'SkillPass', options: { x: 1.1, y: 0.5, w: 2.5, h: 0.42, fontSize: 16, bold: true, color: C.background1, valign: 'middle', margin: 0, isTextBox: true } } },
      { text: { text: 'getskillpass.com', options: { x: 0.6, y: 4.95, w: 4, h: 0.3, fontSize: 11, color: C.accent5, margin: 0, isTextBox: true } } },
      { placeholder: { options: { name: 'kicker', type: 'body', x: 0.6, y: 1.45, w: 8.8, h: 0.4, fontSize: 13, bold: true, color: C.accent2, charSpacing: 2, align: 'left', margin: 0 }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 1.9, w: 8.8, h: 1.7, fontSize: 40, bold: true, color: C.background1, align: 'left', valign: 'top', margin: 0 }, text: '' } },
      { placeholder: { options: { name: 'sub', type: 'body', x: 0.6, y: 3.75, w: 8.2, h: 0.8, fontSize: 18, color: C.accent5, align: 'left', valign: 'top', margin: 0 }, text: '' } },
    ],
  });

  // LESSON: white; title placeholder at a fixed spot; footer with mark and site.
  pres.defineSlideMaster({
    title: 'LESSON',
    background: { color: C.background1 },
    objects: [
      { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.4, w: 8.8, h: 0.75, fontSize: 30, bold: true, color: C.text1, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
      { image: { data: MARK_L, x: 0.6, y: 5.1, w: 0.24, h: 0.24, altText: 'SkillPass logo' } },
      { text: { text: 'SkillPass · Free lesson', options: { x: 0.92, y: 5.07, w: 3.5, h: 0.3, fontSize: 10, color: C.accent6, valign: 'middle', margin: 0, isTextBox: true } } },
      { text: { text: 'getskillpass.com', options: { x: 6.4, y: 5.07, w: 3.0, h: 0.3, fontSize: 10, color: C.accent6, align: 'right', valign: 'middle', margin: 0, isTextBox: true } } },
    ],
  });

  // CLOSE: identical on every video.
  pres.defineSlideMaster({
    title: 'CLOSE',
    background: { color: C.text2 },
    objects: [
      { image: { data: MARK_D, x: 4.55, y: 0.6, w: 0.9, h: 0.9, altText: 'SkillPass logo' } },
      { text: { text: 'Find your next gap', options: { x: 1, y: 1.7, w: 8, h: 0.8, fontSize: 40, bold: true, color: C.background1, align: 'center', isTextBox: true } } },
      { text: { text: 'Take the free skill check. Each gap in your report links to a free lesson like this one.', options: { x: 1.5, y: 2.55, w: 7, h: 0.75, fontSize: 17, color: C.accent5, align: 'center', isTextBox: true } } },
      { image: { data: await pill(HEX.yellow, 3.9, 0.62), x: 3.05, y: 3.5, w: 3.9, h: 0.62, altText: '' } },
      { text: { text: 'getskillpass.com', options: { x: 3.05, y: 3.5, w: 3.9, h: 0.62, fontSize: 20, bold: true, color: C.text1, align: 'center', valign: 'middle', margin: 0, isTextBox: true } } },
      { text: { text: 'Subscribe for more free lessons', options: { x: 1, y: 4.45, w: 8, h: 0.4, fontSize: 14, color: C.background1, align: 'center', isTextBox: true } } },
    ],
  });

  const SEC_INTRO = 'Opening', SEC_LESSON = 'Lesson', SEC_END = 'Closing';
  const notes = {};

  // Card helpers (composed on LESSON slides)
  const iconTile = async (s, name, x, y, size = 0.56) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: size, h: size, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.12, objectName: 'icon tile' });
    s.addImage({ data: await icon(name, HEX.green), x: x + size * 0.22, y: y + size * 0.22, w: size * 0.56, h: size * 0.56, altText: '' });
  };

  // 1. Opening
  pres.addSection({ title: SEC_INTRO });
  let s = pres.addSlide({ masterName: 'OPEN', sectionTitle: SEC_INTRO });
  s.addNotes("Welcome to SkillPass free lessons. Short, practical lessons that help you close the gaps between your skills and the job you want.");

  // 2. Title
  s = pres.addSlide({ masterName: 'TITLE', sectionTitle: SEC_INTRO });
  s.addText('COMMUNICATION · REPORT WRITING', { placeholder: 'kicker' });
  s.addText([
    { text: 'Write a business report people ', options: {} },
    { text: 'actually read', options: { color: HEX.ink, highlight: HEX.yellow } },
  ], { placeholder: 'title' });
  s.addText('A simple structure, a four-line summary and a checklist you can use on your next report.', { placeholder: 'sub' });
  s.addNotes("In this lesson you'll learn how to write a business report that your manager actually reads and acts on. This is one of the most common skill gaps we see in the SkillPass skill check, and the good news is that it's very fixable. By the end, you'll have a simple structure, a four-line summary you can reuse, and a checklist for your next report.");

  // 3. In this lesson (2x2 cards)
  pres.addSection({ title: SEC_LESSON });
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('In this lesson', { placeholder: 'title' });
  const learn = [
    ['LuTarget', 'Start with the answer', 'Put your main point and recommendation first.'],
    ['LuListOrdered', 'Use a simple structure', 'Five sections that work for most reports.'],
    ['LuScanSearch', 'Make findings easy to scan', 'Headings, short paragraphs and numbers with context.'],
    ['LuListChecks', 'Check before you send', 'A quick checklist so nothing comes back.'],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + (i % 2) * 4.5, y = 1.45 + Math.floor(i / 2) * 1.75;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 4.3, h: 1.5, fill: { color: C.background1 }, line: { color: HEX.line, width: 1 }, rectRadius: 0.12, objectName: 'card' });
    await iconTile(s, learn[i][0], x + 0.3, y + 0.3);
    s.addText(learn[i][1], { x: x + 1.05, y: y + 0.28, w: 3.05, h: 0.4, fontSize: 17, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addText(learn[i][2], { x: x + 1.05, y: y + 0.72, w: 3.05, h: 0.6, fontSize: 14, color: C.accent6, margin: 0, valign: 'top', isTextBox: true });
  }
  s.addNotes("Here's what we'll cover. First, starting with the answer. Second, a simple structure that works for most business reports. Third, how to make your findings easy to scan. And finally, a short checklist to run before you hit send.");

  // 4. Why reports go unread (3 cards)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Why most reports go unread', { placeholder: 'title' });
  const why = [
    ['LuClock', 'Readers are busy', 'Your manager may give your report a minute or two before the next meeting.'],
    ['LuBriefcase', 'They need answers', 'Most reports exist to help someone decide what to do next.'],
    ['LuEye', 'The point is buried', 'The answer sits on page four, after pages of background.'],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 3.0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.45, w: 2.8, h: 3.2, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.14, objectName: 'card' });
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 1.75, w: 0.7, h: 0.7, fill: { color: C.background1 }, line: { color: C.background1 } });
    s.addImage({ data: await icon(why[i][0], HEX.green), x: x + 0.47, y: 1.92, w: 0.36, h: 0.36, altText: '' });
    s.addText(why[i][1], { x: x + 0.3, y: 2.65, w: 2.25, h: 0.4, fontSize: 17, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addText(why[i][2], { x: x + 0.3, y: 3.15, w: 2.25, h: 1.2, fontSize: 14, color: C.accent6, margin: 0, valign: 'top', isTextBox: true });
  }
  s.addNotes("Why do so many reports go unread? Three reasons. Readers are busy: your manager may give your report a minute or two between meetings. They need answers: most business reports exist to help someone decide what to do next. And the point is buried: the answer sits on page four, after pages of background. Fix these three things and your reports will stand out.");

  // 5. Start with the answer (before / after)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Start with the answer', { placeholder: 'title' });
  const cols = [
    { x: 0.6, label: 'BEFORE: THE POINT IS BURIED', lc: HEX.coral, ic: 'LuX', fill: C.background1, line: 'F4D4D5',
      body: '"This report covers the background to our supplier payments, the process the team followed, the data we collected and, in section 5, our recommendation."' },
    { x: 5.1, label: 'AFTER: THE ANSWER FIRST', lc: HEX.green, ic: 'LuCheck', fill: C.background2, line: HEX.line,
      body: '"We recommend paying suppliers weekly instead of monthly. It would clear the payment backlog in about six weeks. We need your approval by Friday."' },
  ];
  for (const c of cols) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: c.x, y: 1.45, w: 4.3, h: 2.75, fill: { color: c.fill }, line: { color: c.line, width: 1 }, rectRadius: 0.14, objectName: 'comparison card' });
    s.addImage({ data: await icon(c.ic, c.lc), x: c.x + 0.3, y: 1.72, w: 0.3, h: 0.3, altText: '' });
    s.addText(c.label, { x: c.x + 0.7, y: 1.7, w: 3.4, h: 0.34, fontSize: 12, bold: true, color: c.lc, charSpacing: 1, valign: 'middle', margin: 0, isTextBox: true });
    s.addText(c.body, { x: c.x + 0.3, y: 2.2, w: 3.75, h: 1.8, fontSize: 16, color: C.text1, valign: 'top', margin: 0, isTextBox: true });
  }
  s.addText('Example for illustration. Write the answer in your first two or three sentences.', { x: 0.6, y: 4.4, w: 8.8, h: 0.35, fontSize: 12, italic: true, color: C.accent6, margin: 0, isTextBox: true });
  s.addNotes("The single biggest change you can make is to start with the answer. Look at the example on the left. It tells the reader what the report covers, but not what it says. On the right, the first sentence gives the recommendation, the second gives the main reason, and the third says what you need from the reader. Someone who reads only those three lines already knows what to do. This is an example for illustration, so use your own facts.");

  // 6. Simple structure (process flow)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('A simple structure that works', { placeholder: 'title' });
  const steps = [
    ['Summary', 'The answer, the reason and what you need'],
    ['Background', 'Only what the reader needs to follow'],
    ['Findings', 'What you found, with the numbers'],
    ['Recommendation', 'What should happen, and why'],
    ['Next steps', 'Who does what, by when'],
  ];
  const sw = 1.68, gap = 0.1;
  for (let i = 0; i < 5; i++) {
    const x = 0.6 + i * (sw + gap);
    const first = i === 0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.55, w: sw, h: 2.6, fill: { color: first ? C.accent1 : C.background2 }, line: { color: first ? C.accent1 : C.background2 }, rectRadius: 0.12, objectName: 'step' });
    s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: 1.8, w: 0.5, h: 0.5, fill: { color: first ? C.background1 : C.accent1 }, line: { color: first ? C.background1 : C.accent1 } });
    s.addText(String(i + 1), { x: x + 0.2, y: 1.8, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: first ? C.accent1 : C.background1, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
    s.addText(steps[i][0], { x: x + 0.15, y: 2.5, w: sw - 0.2, h: 0.4, fontSize: 12, bold: true, color: first ? C.background1 : C.text1, margin: 0, isTextBox: true });
    s.addText(steps[i][1], { x: x + 0.15, y: 2.95, w: sw - 0.25, h: 1.1, fontSize: 13, color: first ? C.accent5 : C.accent6, valign: 'top', margin: 0, isTextBox: true });
  }
  s.addText('Most reports fit on one or two pages. Put detail and raw data in an appendix.', { x: 0.6, y: 4.4, w: 8.8, h: 0.35, fontSize: 14, color: C.text1, margin: 0, isTextBox: true });
  s.addNotes("Here is a simple structure that works for most business reports. One: a summary with the answer, the main reason and what you need from the reader. Two: background, but only what the reader needs to follow the rest. Three: findings, what you found, with the numbers. Four: your recommendation, what should happen and why. Five: next steps, who does what, by when. Most reports fit on one or two pages. Put detail and raw data in an appendix for anyone who wants it.");

  // 7. Four-line summary (formula + example)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Write the summary in four lines', { placeholder: 'title' });
  const lines = [['1', 'Purpose', 'Why this report exists'], ['2', 'Key finding', 'The most important thing you found'], ['3', 'Recommendation', 'What you think should happen'], ['4', 'Decision needed', 'What you need, and by when']];
  for (let i = 0; i < 4; i++) {
    const y = 1.45 + i * 0.78;
    s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.5, h: 0.5, fill: { color: C.accent1 }, line: { color: C.accent1 } });
    s.addText(lines[i][0], { x: 0.6, y, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: C.background1, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
    s.addText(lines[i][1], { x: 1.3, y: y - 0.04, w: 3.2, h: 0.3, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addText(lines[i][2], { x: 1.3, y: y + 0.27, w: 3.2, h: 0.3, fontSize: 13, color: C.accent6, margin: 0, isTextBox: true });
  }
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.85, y: 1.45, w: 4.55, h: 3.05, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.14, objectName: 'example card' });
  s.addText('EXAMPLE', { x: 5.15, y: 1.65, w: 2, h: 0.3, fontSize: 11, bold: true, color: C.accent1, charSpacing: 2, margin: 0, isTextBox: true });
  s.addText([
    { text: 'This report reviews late supplier payments at the Lagos branch. ', options: { breakLine: true } },
    { text: 'Payments take 45 days on average because invoices wait for monthly approval. ', options: { breakLine: true } },
    { text: 'We recommend weekly approvals. ', options: { breakLine: true } },
    { text: 'Please approve the change by Friday so it starts next month.' },
  ], { x: 5.15, y: 2.0, w: 4.0, h: 2.35, fontSize: 15, color: C.text1, valign: 'top', paraSpaceAfter: 6, margin: 0, isTextBox: true });
  s.addNotes("Your summary can be just four lines. Line one, the purpose: why this report exists. Line two, the key finding: the most important thing you found. Line three, the recommendation: what you think should happen. Line four, the decision needed: what you need from the reader, and by when. On the right is an example. Notice that every line is one short sentence, and a busy manager can approve it without reading anything else.");

  // 8. Findings easy to scan (4 icon rows)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Make your findings easy to scan', { placeholder: 'title' });
  const scan = [
    ['LuHeading', 'Headings that state the point', '"Late approvals cause most delays", not "Analysis".'],
    ['LuAlignLeft', 'One idea per paragraph', 'Three to four sentences. Lead with the main point.'],
    ['LuHash', 'Numbers with context', '"45 days, up from 30 last year", not just "45 days".'],
    ['LuTable', 'Tables for comparisons', 'Options, costs or branches side by side.'],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + (i % 2) * 4.5, y = 1.5 + Math.floor(i / 2) * 1.55;
    await iconTile(s, scan[i][0], x, y, 0.62);
    s.addText(scan[i][1], { x: x + 0.82, y: y - 0.02, w: 3.45, h: 0.4, fontSize: 17, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addText(scan[i][2], { x: x + 0.82, y: y + 0.4, w: 3.45, h: 0.75, fontSize: 14, color: C.accent6, valign: 'top', margin: 0, isTextBox: true });
  }
  s.addNotes("Now your findings. Make them easy to scan. Use headings that state the point: 'Late approvals cause most delays' tells the reader something; 'Analysis' does not. Keep one idea per paragraph, three or four sentences, with the main point first. Give numbers context: '45 days, up from 30 last year' means much more than '45 days' on its own. And use a table when you compare options, costs or branches, so the reader can see them side by side.");

  // 9. Plain language (before -> after rows)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Write in plain language', { placeholder: 'title' });
  const plain = [
    ['The report was prepared by the finance team', 'The finance team prepared the report'],
    ['In order to reduce costs', 'To reduce costs'],
    ['We will utilise the new system', 'We will use the new system'],
    ['At this point in time', 'Now'],
  ];
  s.addText('INSTEAD OF', { x: 0.6, y: 1.4, w: 4, h: 0.3, fontSize: 11, bold: true, color: C.accent6, charSpacing: 2, margin: 0, isTextBox: true });
  s.addText('WRITE', { x: 5.35, y: 1.4, w: 4, h: 0.3, fontSize: 11, bold: true, color: C.accent1, charSpacing: 2, margin: 0, isTextBox: true });
  const arrow = await icon('LuArrowRight' in lu ? 'LuArrowRight' : 'LuArrowDown', HEX.green);
  for (let i = 0; i < 4; i++) {
    const y = 1.8 + i * 0.72;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 4.3, h: 0.58, fill: { color: 'F4F4F5' }, line: { color: 'F4F4F5' }, rectRadius: 0.1 });
    s.addText(plain[i][0], { x: 0.8, y, w: 4.0, h: 0.58, fontSize: 14, color: C.accent6, valign: 'middle', margin: 0, isTextBox: true });
    s.addImage({ data: arrow, x: 4.98, y: y + 0.16, w: 0.26, h: 0.26, altText: '' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.35, y, w: 4.05, h: 0.58, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.1 });
    s.addText(plain[i][1], { x: 5.55, y, w: 3.75, h: 0.58, fontSize: 14, bold: true, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
  }
  s.addNotes("Plain language makes every report easier to read. Say who did what: 'The finance team prepared the report' is clearer than 'The report was prepared by the finance team'. Cut extra words: 'in order to' becomes 'to'. Choose the simple word: 'use' instead of 'utilise'. And 'at this point in time' is just 'now'. Simple writing doesn't sound less professional. It sounds confident.");

  // 10. Checklist
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Check before you send', { placeholder: 'title' });
  const check = [
    'The answer is in the first three sentences',
    'Every heading tells the reader something',
    'Every number has context and a source',
    'Names, dates and figures are correct',
    'It fits on one or two pages, with detail in an appendix',
    'The decision you need, and the deadline, are clear',
  ];
  const tick = await icon('LuCheck', HEX.white);
  for (let i = 0; i < 6; i++) {
    const x = 0.6 + (i % 2) * 4.5, y = 1.5 + Math.floor(i / 2) * 1.0;
    s.addShape(pres.shapes.OVAL, { x, y, w: 0.44, h: 0.44, fill: { color: C.accent1 }, line: { color: C.accent1 } });
    s.addImage({ data: tick, x: x + 0.11, y: y + 0.11, w: 0.22, h: 0.22, altText: '' });
    s.addText(check[i], { x: x + 0.62, y: y - 0.08, w: 3.65, h: 0.62, fontSize: 15, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
  }
  s.addNotes("Before you send, run through this checklist. Is the answer in the first three sentences? Does every heading tell the reader something? Does every number have context and a source? Are names, dates and figures correct? Does it fit on one or two pages, with detail in an appendix? And is the decision you need, with the deadline, clear? If you can tick all six, send it.");

  // 11. Key points (recap)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Key points', { placeholder: 'title' });
  const keys = ['Start with the answer, not the background', 'Use five sections: summary, background, findings, recommendation, next steps', 'Make findings easy to scan with clear headings and numbers in context', 'Write plainly, and check before you send'];
  for (let i = 0; i < 4; i++) {
    const y = 1.45 + i * 0.82;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 8.8, h: 0.66, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.12, objectName: 'key point' });
    s.addText(String(i + 1), { x: 0.85, y, w: 0.4, h: 0.66, fontSize: 22, bold: true, color: C.accent1, valign: 'middle', margin: 0, isTextBox: true });
    s.addText(keys[i], { x: 1.35, y, w: 7.85, h: 0.66, fontSize: 16, bold: true, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
  }
  s.addNotes("Let's recap. Start with the answer, not the background. Use five sections: summary, background, findings, recommendation and next steps. Make your findings easy to scan with clear headings and numbers in context. And write plainly, then check before you send.");

  // 12. Try it now
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Try it now', { placeholder: 'title' });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.45, w: 5.6, h: 3.1, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.14, objectName: 'task card' });
  s.addImage({ data: await icon('LuPencilLine', HEX.green), x: 0.9, y: 1.75, w: 0.42, h: 0.42, altText: '' });
  s.addText('YOUR 10-MINUTE TASK', { x: 1.45, y: 1.77, w: 4, h: 0.38, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2, valign: 'middle', margin: 0, isTextBox: true });
  s.addText([
    { text: 'Pick a report or long email you sent recently.', options: { bullet: { type: 'number' }, breakLine: true } },
    { text: 'Rewrite the opening as a four-line summary.', options: { bullet: { type: 'number' }, breakLine: true } },
    { text: 'Run the six-point checklist on it.', options: { bullet: { type: 'number' } } },
  ], { x: 0.9, y: 2.35, w: 5.1, h: 2.0, fontSize: 16, color: C.text1, valign: 'top', paraSpaceAfter: 10, margin: 0, isTextBox: true });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.45, y: 1.45, w: 2.95, h: 3.1, fill: { color: C.accent1 }, line: { color: C.accent1 }, rectRadius: 0.14, objectName: 'progress card' });
  s.addImage({ data: await icon('LuTarget', HEX.white), x: 6.75, y: 1.75, w: 0.42, h: 0.42, altText: '' });
  s.addText('See your progress', { x: 6.75, y: 2.35, w: 2.45, h: 0.4, fontSize: 17, bold: true, color: C.background1, margin: 0, isTextBox: true });
  s.addText('Retake your SkillPass skill check after 30 days to see how this skill has grown.', { x: 6.75, y: 2.8, w: 2.45, h: 1.5, fontSize: 14, color: C.accent5, valign: 'top', margin: 0, isTextBox: true });
  s.addNotes("Now try it. Your ten-minute task: pick a report or a long email you sent recently. Rewrite the opening as a four-line summary: purpose, key finding, recommendation and decision needed. Then run the six-point checklist on it. You'll see the difference straight away. And after 30 days, retake your SkillPass skill check to see how this skill has grown.");

  // 13. Closing
  pres.addSection({ title: SEC_END });
  s = pres.addSlide({ masterName: 'CLOSE', sectionTitle: SEC_END });
  s.addNotes("Thanks for watching. Find your next gap with the free skill check at getskillpass.com. Each gap in your report links to a free lesson like this one. Subscribe for more free lessons.");

  await pres.writeFile({ fileName: 'SkillPass-Lesson-01-Report-Writing.pptx' });
  await applyTheme('SkillPass-Lesson-01-Report-Writing.pptx', THEME);
  console.log('written');
})();
