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
  pres.title = 'Excel skills employers actually test';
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
  s.addText('DATA · EXCEL', { placeholder: 'kicker' });
  s.addText([
    { text: 'Excel skills employers ', options: {} },
    { text: 'actually test', options: { color: HEX.ink, highlight: HEX.yellow } },
  ], { placeholder: 'title' });
  s.addText('Clean data, lookups, PivotTables and a simple model you can build in one sitting.', { placeholder: 'sub' });
  s.addNotes("In this lesson you'll learn the Excel skills employers actually test: keeping data clean, looking up values, summarising with a PivotTable, and building a simple model that anyone can follow. Advanced Excel is one of the most common gaps in the SkillPass skill check, and you can close a big part of it with the habits in this lesson.");

  // 3. In this lesson
  pres.addSection({ title: SEC_LESSON });
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('In this lesson', { placeholder: 'title' });
  const learn = [
    ['LuTable', 'Keep data in a clean table', 'One header row, one record per row.'],
    ['LuSearch', 'Look up values', 'XLOOKUP, or INDEX and MATCH in older Excel.'],
    ['LuChartBar', 'Use a PivotTable', 'Totals by branch, month or product in seconds.'],
    ['LuCalculator', 'Build a simple model', 'Inputs in one place, formulas that follow them.'],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + (i % 2) * 4.5, y = 1.45 + Math.floor(i / 2) * 1.75;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 4.3, h: 1.5, fill: { color: C.background1 }, line: { color: HEX.line, width: 1 }, rectRadius: 0.12, objectName: 'card' });
    await iconTile(s, learn[i][0], x + 0.3, y + 0.3);
    s.addText(learn[i][1], { x: x + 1.05, y: y + 0.28, w: 3.05, h: 0.4, fontSize: 17, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addText(learn[i][2], { x: x + 1.05, y: y + 0.72, w: 3.05, h: 0.6, fontSize: 14, color: C.accent6, margin: 0, valign: 'top', isTextBox: true });
  }
  s.addNotes("Here's what we'll cover. First, keeping your data in a clean table. Second, looking up values with XLOOKUP, or INDEX and MATCH if you have an older version of Excel. Third, summarising data with a PivotTable. And fourth, building a simple model with your inputs in one place.");

  // 4. Why Excel tasks go wrong
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Why Excel tasks go wrong', { placeholder: 'title' });
  const why = [
    ['LuShuffle', 'Messy data', 'Merged cells, blank rows and dates typed as text break formulas and PivotTables.'],
    ['LuCopy', 'Copy and paste', 'Totals done by hand have to be redone every time the data changes.'],
    ['LuLock', 'Typed-in numbers', 'A figure typed inside a formula hides an assumption nobody can see or change.'],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 3.0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.45, w: 2.8, h: 3.2, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.14, objectName: 'card' });
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 1.75, w: 0.7, h: 0.7, fill: { color: C.background1 }, line: { color: C.background1 } });
    s.addImage({ data: await icon(why[i][0], HEX.green), x: x + 0.47, y: 1.92, w: 0.36, h: 0.36, altText: '' });
    s.addText(why[i][1], { x: x + 0.3, y: 2.65, w: 2.25, h: 0.4, fontSize: 17, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addText(why[i][2], { x: x + 0.3, y: 3.15, w: 2.25, h: 1.3, fontSize: 14, color: C.accent6, margin: 0, valign: 'top', isTextBox: true });
  }
  s.addNotes("Why do Excel tasks go wrong, in tests and at work? Three reasons. Messy data: merged cells, blank rows and dates typed as text break formulas and PivotTables. Copy and paste: totals done by hand have to be redone every time the data changes. And typed-in numbers: a figure typed inside a formula hides an assumption that nobody can see or change. The rest of this lesson fixes all three.");

  // 5. Clean table (before / after)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Start with a clean table', { placeholder: 'title' });
  const cols = [
    { x: 0.6, label: 'BEFORE: HARD TO USE', lc: HEX.coral, ic: 'LuX', fill: C.background1, line: 'F4D4D5',
      body: ['Merged title cells across the top', 'Blank rows between branches', 'Subtotals typed in the middle', 'Dates typed as "5th Jan"'] },
    { x: 5.1, label: 'AFTER: READY FOR FORMULAS', lc: HEX.green, ic: 'LuCheck', fill: C.background2, line: HEX.line,
      body: ['One header row, one record per row', 'No blank rows or merged cells', 'Totals calculated, never typed', 'Real dates; Ctrl+T to make it a Table'] },
  ];
  for (const c of cols) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: c.x, y: 1.45, w: 4.3, h: 2.85, fill: { color: c.fill }, line: { color: c.line, width: 1 }, rectRadius: 0.14, objectName: 'comparison card' });
    s.addImage({ data: await icon(c.ic, c.lc), x: c.x + 0.3, y: 1.72, w: 0.3, h: 0.3, altText: '' });
    s.addText(c.label, { x: c.x + 0.7, y: 1.7, w: 3.4, h: 0.34, fontSize: 12, bold: true, color: c.lc, charSpacing: 1, valign: 'middle', margin: 0, isTextBox: true });
    s.addText(c.body.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < c.body.length - 1 } })), { x: c.x + 0.3, y: 2.2, w: 3.8, h: 1.95, fontSize: 15, color: C.text1, valign: 'top', paraSpaceAfter: 6, margin: 0, isTextBox: true });
  }
  s.addText('Ctrl+T turns a range into an Excel Table: formulas and PivotTables then grow with your data.', { x: 0.6, y: 4.45, w: 8.8, h: 0.35, fontSize: 12, italic: true, color: C.accent6, margin: 0, isTextBox: true });
  s.addNotes("Everything starts with a clean table. On the left is what we often see: merged title cells, blank rows between branches, subtotals typed in the middle, and dates typed as text, like '5th Jan'. On the right is the fix: one header row, one record per row, no blank rows or merged cells, totals calculated and never typed, and real dates. Then select your data and press Control and T to turn it into an Excel Table. Formulas and PivotTables built on a Table grow automatically when you add new rows.");

  // 6. Lookups (formula cards)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Look up values with one formula', { placeholder: 'title' });
  const fx = [
    { x: 0.6, tag: 'MICROSOFT 365 AND EXCEL 2021+', name: 'XLOOKUP', f: '=XLOOKUP(A2, Prices[Item], Prices[Price], "Not found")', fill: C.background2, line: HEX.line },
    { x: 5.1, tag: 'OLDER VERSIONS OF EXCEL', name: 'INDEX and MATCH', f: '=INDEX(Prices[Price], MATCH(A2, Prices[Item], 0))', fill: C.background1, line: HEX.line },
  ];
  for (const c of fx) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: c.x, y: 1.45, w: 4.3, h: 2.6, fill: { color: c.fill }, line: { color: c.line, width: 1 }, rectRadius: 0.14, objectName: 'formula card' });
    s.addText(c.tag, { x: c.x + 0.3, y: 1.68, w: 3.8, h: 0.3, fontSize: 11, bold: true, color: C.accent1, charSpacing: 1, margin: 0, isTextBox: true });
    s.addText(c.name, { x: c.x + 0.3, y: 2.02, w: 3.8, h: 0.45, fontSize: 20, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: c.x + 0.3, y: 2.6, w: 3.7, h: 1.15, fill: { color: HEX.ink }, line: { color: HEX.ink }, rectRadius: 0.1 });
    s.addText(c.f, { x: c.x + 0.45, y: 2.6, w: 3.45, h: 1.15, fontSize: 13, fontFace: 'Courier New', color: HEX.pale, valign: 'middle', margin: 0, isTextBox: true });
  }
  s.addText('Both find the item in A2 in the Prices table and return its price. Avoid VLOOKUP column numbers that break when columns move.', { x: 0.6, y: 4.25, w: 8.8, h: 0.55, fontSize: 13, color: C.text1, margin: 0, isTextBox: true });
  s.addNotes("Next, lookups. In Microsoft 365 and Excel 2021 or later, use XLOOKUP. This formula finds the item in cell A2 in the Item column of the Prices table, and returns the matching price. If the item isn't there, it shows 'Not found' instead of an error. In older versions of Excel, INDEX and MATCH does the same job. Both are safer than VLOOKUP with a column number, which gives the wrong answer when someone inserts a column.");

  // 7. PivotTable steps
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Summarise with a PivotTable', { placeholder: 'title' });
  const steps = [
    ['Click', 'Any cell inside your table'],
    ['Insert', 'Insert, then PivotTable, then OK'],
    ['Rows', 'Drag Branch into Rows'],
    ['Values', 'Drag Sales into Values (Sum)'],
    ['Columns', 'Drag Month into Columns'],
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
  s.addText('After new data comes in, right-click the PivotTable and choose Refresh.', { x: 0.6, y: 4.4, w: 8.8, h: 0.35, fontSize: 14, color: C.text1, margin: 0, isTextBox: true });
  s.addNotes("A PivotTable turns thousands of rows into a clear summary in seconds, with no formulas. One: click any cell inside your table. Two: go to Insert, then PivotTable, then OK. Three: drag Branch into Rows. Four: drag Sales into Values, which gives you a sum. Five: drag Month into Columns. You now have sales by branch and month. When new data comes in, right-click the PivotTable and choose Refresh.");

  // 8. Formulas worth knowing
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Four formulas worth knowing', { placeholder: 'title' });
  const scan = [
    ['LuSigma', 'SUMIFS', 'Adds values that meet several conditions, like one branch in one month.'],
    ['LuHash', 'COUNTIFS', 'Counts rows that meet several conditions, like late invoices over ₦1m.'],
    ['LuShieldCheck', 'IFERROR', 'Shows a clean message instead of #N/A or #DIV/0!.'],
    ['LuCalendar', 'EOMONTH', 'Gives the last day of a month, handy for period-end reports.'],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + (i % 2) * 4.5, y = 1.5 + Math.floor(i / 2) * 1.55;
    await iconTile(s, scan[i][0], x, y, 0.62);
    s.addText(scan[i][1], { x: x + 0.82, y: y - 0.02, w: 3.45, h: 0.4, fontSize: 17, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addText(scan[i][2], { x: x + 0.82, y: y + 0.4, w: 3.45, h: 0.75, fontSize: 14, color: C.accent6, valign: 'top', margin: 0, isTextBox: true });
  }
  s.addNotes("Four more formulas are worth knowing. SUMIFS adds values that meet several conditions, for example sales for one branch in one month. COUNTIFS counts rows that meet several conditions, like late invoices over one million naira. IFERROR shows a clean message instead of errors like N/A or divide by zero. And EOMONTH gives you the last day of a month, which is handy for period-end reports.");

  // 9. Simple model (inputs -> outputs)
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Build a simple model anyone can follow', { placeholder: 'title' });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.45, w: 4.3, h: 2.95, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.14, objectName: 'inputs card' });
  s.addText('INPUTS (ONE PLACE, ONE COLOUR)', { x: 0.9, y: 1.65, w: 3.8, h: 0.3, fontSize: 11, bold: true, color: C.accent1, charSpacing: 1, margin: 0, isTextBox: true });
  const ins = [['Price per unit', '₦2,500'], ['Units sold per month', '1,200'], ['Monthly growth', '3%'], ['Cost per unit', '₦1,600']];
  for (let i = 0; i < 4; i++) {
    const y = 2.05 + i * 0.55;
    s.addText(ins[i][0], { x: 0.9, y, w: 2.5, h: 0.42, fontSize: 14, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 3.45, y, w: 1.2, h: 0.42, fill: { color: 'FFF7D6' }, line: { color: HEX.yellow, width: 1 }, rectRadius: 0.08 });
    s.addText(ins[i][1], { x: 3.45, y, w: 1.2, h: 0.42, fontSize: 14, bold: true, color: C.text1, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
  }
  s.addImage({ data: await icon('LuArrowRight', HEX.green), x: 5.0, y: 2.75, w: 0.36, h: 0.36, altText: '' });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.45, y: 1.45, w: 3.95, h: 2.95, fill: { color: C.background1 }, line: { color: HEX.line, width: 1 }, rectRadius: 0.14, objectName: 'outputs card' });
  s.addText('CALCULATIONS (FORMULAS ONLY)', { x: 5.75, y: 1.65, w: 3.5, h: 0.3, fontSize: 11, bold: true, color: C.accent1, charSpacing: 1, margin: 0, isTextBox: true });
  s.addText([
    { text: 'Revenue = Price × Units', options: { bullet: true, breakLine: true } },
    { text: 'Costs = Cost per unit × Units', options: { bullet: true, breakLine: true } },
    { text: 'Profit = Revenue − Costs', options: { bullet: true, breakLine: true } },
    { text: 'Next month: Units × (1 + Growth)', options: { bullet: true } },
  ], { x: 5.75, y: 2.05, w: 3.5, h: 2.2, fontSize: 14, color: C.text1, valign: 'top', paraSpaceAfter: 8, margin: 0, isTextBox: true });
  s.addText('Example figures for illustration. Change an input and every result updates.', { x: 0.6, y: 4.5, w: 8.8, h: 0.35, fontSize: 12, italic: true, color: C.accent6, margin: 0, isTextBox: true });
  s.addNotes("Now a simple model. The rule is: inputs in one place, in one colour, and everything else is a formula that points to them. Here the inputs are price per unit, units sold, monthly growth and cost per unit. The calculations never contain a typed number: revenue is price times units, costs are cost per unit times units, profit is revenue minus costs, and next month's units are this month's units times one plus growth. These are example figures. The point is that when you change one input, every result updates, and anyone checking your work can see every assumption.");

  // 10. Checklist
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Check before you send a spreadsheet', { placeholder: 'title' });
  const check = [
    'Data sits in one clean table, with no blank rows',
    'No numbers typed inside formulas',
    'Inputs are labelled and in one colour',
    'Totals agree, for example the PivotTable and a SUMIFS check',
    'No #N/A, #REF! or #DIV/0! errors left',
    'Sheets are named and the first sheet explains the file',
  ];
  const tick = await icon('LuCheck', HEX.white);
  for (let i = 0; i < 6; i++) {
    const x = 0.6 + (i % 2) * 4.5, y = 1.5 + Math.floor(i / 2) * 1.0;
    s.addShape(pres.shapes.OVAL, { x, y, w: 0.44, h: 0.44, fill: { color: C.accent1 }, line: { color: C.accent1 } });
    s.addImage({ data: tick, x: x + 0.11, y: y + 0.11, w: 0.22, h: 0.22, altText: '' });
    s.addText(check[i], { x: x + 0.62, y: y - 0.08, w: 3.65, h: 0.62, fontSize: 15, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
  }
  s.addNotes("Before you send a spreadsheet, run this checklist. Is your data in one clean table, with no blank rows? Are there no numbers typed inside formulas? Are your inputs labelled and in one colour? Do your totals agree, for example the PivotTable total and a SUMIFS check? Are there no error values left, like N/A, REF or divide by zero? And are your sheets named, with the first sheet explaining the file? If you can tick all six, send it.");

  // 11. Key points
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Key points', { placeholder: 'title' });
  const keys = ['Keep data in one clean table, then press Ctrl+T', 'Use XLOOKUP, or INDEX and MATCH, instead of VLOOKUP column numbers', 'Summarise with a PivotTable and check totals with SUMIFS', 'Put inputs in one place and never type numbers inside formulas'];
  for (let i = 0; i < 4; i++) {
    const y = 1.45 + i * 0.82;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 8.8, h: 0.66, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.12, objectName: 'key point' });
    s.addText(String(i + 1), { x: 0.85, y, w: 0.4, h: 0.66, fontSize: 22, bold: true, color: C.accent1, valign: 'middle', margin: 0, isTextBox: true });
    s.addText(keys[i], { x: 1.35, y, w: 7.85, h: 0.66, fontSize: 16, bold: true, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
  }
  s.addNotes("Let's recap. Keep your data in one clean table, then press Control T. Use XLOOKUP, or INDEX and MATCH, instead of VLOOKUP column numbers. Summarise with a PivotTable, and check the totals with SUMIFS. And put your inputs in one place, and never type numbers inside formulas.");

  // 12. Try it now
  s = pres.addSlide({ masterName: 'LESSON', sectionTitle: SEC_LESSON });
  s.addText('Try it now', { placeholder: 'title' });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.45, w: 5.6, h: 3.1, fill: { color: C.background2 }, line: { color: C.background2 }, rectRadius: 0.14, objectName: 'task card' });
  s.addImage({ data: await icon('LuPencilLine', HEX.green), x: 0.9, y: 1.75, w: 0.42, h: 0.42, altText: '' });
  s.addText('YOUR 15-MINUTE TASK', { x: 1.45, y: 1.77, w: 4, h: 0.38, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2, valign: 'middle', margin: 0, isTextBox: true });
  s.addText([
    { text: 'Take any list with dates, a category and amounts.', options: { bullet: { type: 'number' }, breakLine: true } },
    { text: 'Clean it and press Ctrl+T.', options: { bullet: { type: 'number' }, breakLine: true } },
    { text: 'Build a PivotTable by category and month.', options: { bullet: { type: 'number' }, breakLine: true } },
    { text: 'Check one total with SUMIFS.', options: { bullet: { type: 'number' } } },
  ], { x: 0.9, y: 2.35, w: 5.1, h: 2.1, fontSize: 16, color: C.text1, valign: 'top', paraSpaceAfter: 8, margin: 0, isTextBox: true });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.45, y: 1.45, w: 2.95, h: 3.1, fill: { color: C.accent1 }, line: { color: C.accent1 }, rectRadius: 0.14, objectName: 'progress card' });
  s.addImage({ data: await icon('LuTarget', HEX.white), x: 6.75, y: 1.75, w: 0.42, h: 0.42, altText: '' });
  s.addText('See your progress', { x: 6.75, y: 2.35, w: 2.45, h: 0.4, fontSize: 17, bold: true, color: C.background1, margin: 0, isTextBox: true });
  s.addText('Retake your SkillPass skill check after 30 days to see how this skill has grown.', { x: 6.75, y: 2.8, w: 2.45, h: 1.5, fontSize: 14, color: C.accent5, valign: 'top', margin: 0, isTextBox: true });
  s.addNotes("Now try it. Your fifteen-minute task: take any list with dates, a category and amounts. It could be your own spending, or sales from work. Clean it and press Control T. Build a PivotTable by category and month. Then check one total with SUMIFS. If the two numbers match, you've just done what many Excel tests ask for. And after 30 days, retake your SkillPass skill check to see how this skill has grown.");

  // 13. Closing
  pres.addSection({ title: SEC_END });
  s = pres.addSlide({ masterName: 'CLOSE', sectionTitle: SEC_END });
  s.addNotes("Thanks for watching. Find your next gap with the free skill check at getskillpass.com. Each gap in your report links to a free lesson like this one. Subscribe for more free lessons.");

  await pres.writeFile({ fileName: 'SkillPass-Lesson-02-Excel.pptx' });
  await applyTheme('SkillPass-Lesson-02-Excel.pptx', THEME);
  console.log('written');
})();
