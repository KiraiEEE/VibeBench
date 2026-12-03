// Defence deck: 29 main slides (about 20 minutes) + indexed backup. Writes new.pptx and presenter_script.new.txt.
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const SKILL = "C:/Users/KiraiEEE/.claude/skills/synced/b630e798-1c8d-442d-8a87-f8ada068aa59_8e2f5b36-da17-4160-9c3c-342d6ed2004d/pptx";
const { applyTheme } = require(SKILL + "/scripts/apply_theme.js");

const OUT = process.argv[2] || path.join(__dirname, "new.pptx");
const IMG = (f) => path.join(__dirname, "img", f);

// ---------- palette (the navy and teal of the previous deck) ----------
const NAVY = "202A36", SLATE = "34495E", TEAL = "46CEAE", TEALD = "177A63",
  GREY = "5C6773", MUTED = "8A939D", LIGHT = "F2F4F7", LINE = "D9DDE2",
  TINT = "E4F6F0", WHITE = "FFFFFF", RED = "B03A2E", ROW = "F7F8FA";
const PC = { SRP: "1F6FAE", OCP: "C8621A", LSP: "2A8A3A", ISP: "B8312F", DIP: "7B4FA8" };
const HEAD = "Arial", BODY = "Calibri";

const THEME = {
  name: "VibeBench Defence", headFontFace: HEAD, bodyFontFace: BODY,
  colors: { dk1: NAVY, lt1: WHITE, dk2: SLATE, lt2: LIGHT, accent1: TEAL, accent2: TEALD,
    accent3: GREY, accent4: "1F6FAE", accent5: "C8621A", accent6: RED, hlink: TEALD, folHlink: SLATE },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "Evaluating Coding Agent Quality";
pres.subject = "Application to Software Design Principles";
pres.author = "Akram Ben Fekih";
pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };

const W = 13.333, X0 = 0.6, CW = 12.133;

// ---------- layouts ----------
const titlePh = { placeholder: { options: { name: "title", type: "title", x: X0, y: 0.38, w: CW, h: 0.8,
  fontFace: HEAD, fontSize: 26, bold: true, color: NAVY, align: "left", valign: "middle", margin: 0 }, text: "" } };
const solidMark = ["1F6FAE", "C8621A", "2A8A3A", "B8312F", "7B4FA8"].map((c, i) => ({ rect: { x: 11.42 + i * 0.13, y: 7.1, w: 0.09, h: 0.09, fill: { color: c }, line: { color: c } } }));
pres.defineSlideMaster({ title: "CONTENT", background: { color: WHITE }, objects: [titlePh, ...solidMark],
  slideNumber: { x: 12.0, y: 6.98, w: 0.73, h: 0.3, fontFace: BODY, fontSize: 10, color: MUTED, align: "right" } });
pres.defineSlideMaster({ title: "BACKUP", background: { color: WHITE }, objects: [titlePh],
  slideNumber: { x: 12.0, y: 6.98, w: 0.73, h: 0.3, fontFace: BODY, fontSize: 10, color: MUTED, align: "right" } });
pres.defineSlideMaster({ title: "COVER", background: { color: WHITE }, objects: [] });
pres.defineSlideMaster({ title: "DARK", background: { path: IMG("bg_code.png") }, objects: [],
  slideNumber: { x: 12.0, y: 6.98, w: 0.73, h: 0.3, fontFace: BODY, fontSize: 10, color: "8A97A6", align: "right" } });

// ---------- helpers ----------
function pngSize(f) { const b = fs.readFileSync(IMG(f)); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
function fit(f, x, y, w, h, ha = "center", va = "top") {
  const s = pngSize(f), r = s.w / s.h; let ww = w, hh = w / r;
  if (hh > h) { hh = h; ww = h * r; }
  const xx = ha === "left" ? x : ha === "right" ? x + w - ww : x + (w - ww) / 2;
  const yy = va === "top" ? y : va === "bottom" ? y + h - hh : y + (h - hh) / 2;
  return { path: IMG(f), x: xx, y: yy, w: ww, h: hh };
}
function img(s, f, x, y, w, h, ha, va, extra = {}) { const o = fit(f, x, y, w, h, ha, va); s.addImage({ ...o, ...extra }); return o; }
function T(s, text, o) { s.addText(text, { fontFace: BODY, color: NAVY, margin: 0, valign: "top", isTextBox: true, ...o }); }
function box(s, x, y, w, h, fill = LIGHT, line) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: line || fill, width: line ? 1 : 0 }, rectRadius: 0.06 });
}
function num(s, n, x, y, d = 0.42, fill = NAVY) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill } });
  T(s, String(n), { x, y, w: d, h: d, fontSize: 13, bold: true, color: WHITE, align: "center", valign: "middle" });
}
function stat(s, x, y, w, h, big, label, o = {}) {
  const dark = o.dark !== false;
  box(s, x, y, w, h, dark ? NAVY : (o.fill || LIGHT));
  T(s, big, { x: x + 0.25, y: y + 0.18, w: w - 0.5, h: o.bigH || 0.75, fontFace: HEAD, fontSize: o.size || 34, bold: true,
    color: dark ? TEAL : TEALD, align: o.align || "left", valign: "middle", fit: "shrink" });
  T(s, label, { x: x + 0.25, y: y + 0.2 + (o.bigH || 0.75), w: w - 0.5, h: h - (o.bigH || 0.75) - 0.35,
    fontSize: o.labelSize || 13, color: dark ? "D5DCE4" : GREY, align: o.align || "left" });
}
function label(s, text, x, y, w, color = TEALD) {
  T(s, text.toUpperCase(), { x, y, w, h: 0.28, fontSize: 11, bold: true, color, charSpacing: 1 });
}

const SECTIONS = ["Context", "State of the art", "Method", "Results", "Conclusion"];
function tracker(s, cur) {
  const runs = [];
  SECTIONS.forEach((n, i) => {
    runs.push({ text: n, options: { bold: n === cur, color: n === cur ? TEALD : "A3ABB4" } });
    if (i < SECTIONS.length - 1) runs.push({ text: "   /   ", options: { color: "C9CED4" } });
  });
  T(s, runs, { x: X0, y: 6.98, w: 8, h: 0.3, fontSize: 10, valign: "middle" });
}

let currentSection = null;
let slideCount = 0;
const SCRIPT = []; // [slide number, title, notes] for presenter_script.txt
const backupDefs = []; // {group, title, build(s)}
const B = (group, title, build) => backupDefs.push({ group, title, build });
function section(name) { pres.addSection({ title: name }); currentSection = name; }
function content(title, sec, notes) {
  slideCount++;
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: currentSection });
  s.addText(title, { placeholder: "title" });
  tracker(s, sec);
  if (notes) { s.addNotes(notes); SCRIPT.push([slideCount, title, notes]); }
  return s;
}
// ---------- native chart helpers (sans-serif, readable when projected) ----------
function hline(s, x, y, w, color, width = 1, dash) { s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width, dashType: dash } }); }
function vline(s, x, y, h, color, width = 1, dash) { s.addShape(pres.shapes.LINE, { x, y, w: 0, h, line: { color, width, dashType: dash } }); }
function dot(s, cx, cy, d, fill, line, lw = 1) {
  s.addShape(pres.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: fill ? { color: fill } : { type: "none" }, line: { color: line || fill, width: lw } });
}
function diamond(s, cx, cy, d, color, dash) {
  s.addShape(pres.shapes.DIAMOND, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: WHITE }, line: { color, width: 1.75, dashType: dash } });
}
function arrow(s, x, y, w, h, color = MUTED, width = 1.5) {
  s.addShape(pres.shapes.LINE, { x, y, w, h, line: { color, width, endArrowType: "triangle" } });
}
function codePanel(s, x, y, w, h, head, lines, o = {}) {
  box(s, x, y, w, h, "1B2430");
  if (head) T(s, head, { x: x + 0.2, y: y + 0.1, w: w - 0.4, h: 0.32, fontSize: 11, bold: true, color: o.headColor || TEAL, charSpacing: 1 });
  const runs = [], pad = head ? 0.2 : 0.12, top = head ? 0.48 : 0.12;
  lines.forEach(([txt, col], i) => runs.push({ text: txt, options: { color: col || "C9D1DA", breakLine: i < lines.length - 1 } }));
  T(s, runs, { x: x + pad, y: y + top, w: w - 2 * pad, h: h - top - 0.1, fontFace: "Consolas", fontSize: o.fontSize || 12.5, paraSpaceAfter: 2, valign: head ? "top" : "middle" });
}

// table helper. header: array of rows; each cell string or {text, options}
// Readability rules (2026-11-24): body and header at the same size, never below 13 pt; real cell padding;
// a header cell takes the alignment of its column when the header is a plain one-row header; a teal rule
// under the header; light zebra rows with a hairline between rows.
function table(s, header, rows, o) {
  const fs_ = Math.max(o.fontSize || 14, o.minFont || 13);
  const hl = o.hl || [];
  const PAD = o.pad || [0.06, 0.14, 0.06, 0.14];
  const nCols = (o.colW || []).length;
  const colAlign = [];
  rows.forEach((r) => r.forEach((c, ci) => {
    if (c && typeof c === "object" && c.options && c.options.align && !c.options.group && colAlign[ci] === undefined) colAlign[ci] = c.options.align;
  }));
  const H = header.map((r, hi) => r.map((c, ci) => {
    const cc = typeof c === "string" ? { text: c, options: {} } : c;
    const simple = nCols && r.length === nCols && header.length === 1;
    const align = (cc.options && cc.options.align) || (simple && colAlign[ci]) || "left";
    const last = hi === header.length - 1 || (cc.options && cc.options.rowspan);
    return { text: cc.text, options: { bold: true, color: WHITE, fill: { color: NAVY }, fontSize: o.headFontSize || fs_, align, margin: o.headPad || PAD,
      border: [{ type: "none" }, { type: "none" }, last ? { pt: 2, color: TEAL } : { type: "none" }, { type: "none" }], ...cc.options, ...(cc.options && cc.options.align ? {} : { align }) } };
  }));
  const R = rows.map((r, ri) => r.map((c, ci) => {
    const cc = typeof c === "string" ? { text: c, options: {} } : (c.text !== undefined ? c : { text: c, options: {} });
    const isGroup = cc.options && cc.options.group;
    let fill = isGroup ? LIGHT : (ri % 2 ? ROW : WHITE);
    if (!isGroup && hl.includes(ci)) fill = TINT;
    const opt = { fill: { color: fill }, color: NAVY, fontSize: fs_, align: "left", margin: PAD,
      border: [{ type: "none" }, { type: "none" }, { pt: 0.75, color: LINE }, { type: "none" }], ...cc.options };
    delete opt.group;
    if (isGroup) opt.bold = true;
    return { text: cc.text, options: opt };
  }));
  let rowH = o.rowH;
  if (typeof rowH === "number") rowH = [...H.map(() => Math.max(Math.min(rowH, 0.5), 0.42)), ...R.map(() => rowH)];
  s.addTable([...H, ...R], { x: o.x ?? X0, y: o.y ?? 1.5, w: o.w ?? CW, colW: o.colW, fontFace: BODY, valign: "middle",
    rowH, autoPage: false });
}
function bullets(items, o = {}) {
  return items.map((it, i) => {
    const runs = Array.isArray(it) ? it : [{ text: it }];
    return runs.map((r, j) => ({ text: r.text, options: { ...(r.options || {}), bullet: j === 0 ? { indent: 14 } : undefined,
      paraSpaceAfter: o.space ?? 8, breakLine: j === runs.length - 1 && i < items.length - 1 } }));
  }).flat();
}
const b = (t) => ({ text: t, options: { bold: true } });
const t = (t_) => ({ text: t_ });

// =====================================================================
// MAIN TALK
// =====================================================================
section("Opening");
{
  slideCount++;
  const s = pres.addSlide({ masterName: "COVER", sectionTitle: currentSection });
  // logo strip on white
  img(s, "s01_Picture_16.png", 0.7, 0.32, 2.0, 0.95, "left", "middle");
  img(s, "s01_Picture_18.png", W / 2 - 0.6, 0.27, 1.2, 1.05, "center", "middle");
  img(s, "s01_Picture_20.png", W - 0.7 - 2.0, 0.27, 2.0, 1.05, "right", "middle");
  // academic title block: rules above and below, centred, a thin band in the five principle colours
  hline(s, X0, 1.55, CW, LINE, 1);
  T(s, "MASTER'S THESIS DEFENCE   ·   ACADEMIC YEAR 2025/2026", { x: X0, y: 1.8, w: CW, h: 0.3, fontSize: 12, bold: true, color: TEALD, charSpacing: 2, align: "center" });
  T(s, "Evaluating Coding Agent Quality", { x: X0, y: 2.15, w: CW, h: 0.85, fontFace: HEAD, fontSize: 38, bold: true, color: NAVY, align: "center", valign: "middle" });
  T(s, "Application to Software Design Principles", { x: X0, y: 2.98, w: CW, h: 0.55, fontFace: HEAD, fontSize: 22, color: SLATE, align: "center", valign: "middle" });
  // author's own cover tweaks (2026-11-24): no colour band, no institution line, no lower rule, no column dividers
  T(s, [{ text: "Thesis submitted in partial fulfilment of the requirements for the ", options: { italic: true } }, { text: "Research Master's Degree in Computer Science", options: { bold: true } }],
    { x: X0, y: 3.73, w: CW, h: 0.4, fontSize: 14, color: GREY, align: "center", valign: "middle" });
  // people
  const cols = [["Prepared by", [["Akram Ben Fekih", ""]]], ["Supervised by", [["Dr. Maha Khemaja", ""]]],
    ["Jury", [["Dr. Ahmed Ghazi Blaiech", "President"], ["Dr. Ikbel Sayahi", "Reviewer"]]]];
  const cw = CW / 3;
  cols.forEach(([k, people], i) => {
    const x = X0 + i * cw + (i ? 0.3 : 0.25);
    label(s, k, x, 5.45, cw - 0.5, TEALD);
    const runs = [];
    people.forEach(([n, role], j) => {
      runs.push({ text: n, options: { bold: true, color: NAVY, breakLine: !role && j < people.length - 1 } });
      if (role) runs.push({ text: "   " + role, options: { color: GREY, fontSize: 13, breakLine: j < people.length - 1 } });
    });
    T(s, runs, { x, y: 5.8, w: cw - 0.5, h: 0.95, fontSize: 17, paraSpaceAfter: 4 });
  });
  const n0 = "Good morning. Thank you to the jury for being here. My thesis is called Evaluating Coding Agent Quality, applied to software design principles. In one sentence: AI coding agents now send real code to real projects, and I measured whether that code respects the classic rules of good object-oriented design, in Java and in Python.";
  s.addNotes(n0); SCRIPT.push([slideCount, "Title slide", n0]);
}

{ // Plan (author renamed it from Outline)
  const s = content("Plan", null,
    "The talk has five parts. First, the context: what coding agents do today, and the question of this thesis. Second, the state of the art: the SOLID principles, what other researchers found, and the gap they leave, which gives my two research questions. Third, the method: the dataset, the pipeline, the before and after delta, the detectors, the formulas and the tools. Fourth, the results: whether the detectors can be trusted, how often agents violate each principle, and what explains the differences. Fifth, the conclusion.");
  const parts = [["Context", "Why does design matter now?", "Coding agents today, agent pull requests in real projects, the problem, the question"],
    ["State of the art", "What do we already know?", "The SOLID principles, key studies, a comparison, the gap, research questions"],
    ["Method", "How is design measured, and checked?", "AIDev, the pipeline, the before/after delta, the SOLID proxies, formulas, tools"],
    ["Results", "What did the agents do?", "Detector validity, a real violation, corrected rates, size and agent, outcomes, present vs introduced"],
    ["Conclusion", "What holds, and what next?", "Answers to the research questions, contributions, next steps"]];
  const gap = 0.18, cw = (CW - 4 * gap) / 5;
  parts.forEach(([h, q, d], i) => {
    const x = X0 + i * (cw + gap), hl = i === 3;
    box(s, x, 1.5, cw, 5.25, LIGHT);
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.5, w: cw, h: 0.09, fill: { color: hl ? TEALD : NAVY }, line: { color: hl ? TEALD : NAVY } });
    T(s, "0" + (i + 1), { x: x + 0.25, y: 1.8, w: 1.5, h: 0.85, fontFace: HEAD, fontSize: 42, bold: true, color: hl ? TEALD : NAVY, valign: "middle" });
    T(s, h, { x: x + 0.25, y: 2.75, w: cw - 0.4, h: 0.5, fontFace: HEAD, fontSize: 18, bold: true, color: NAVY, valign: "middle" });
    T(s, q, { x: x + 0.25, y: 3.3, w: cw - 0.4, h: 0.75, fontSize: 14, italic: true, color: TEALD });
    hline(s, x + 0.25, 4.15, cw - 0.5, LINE, 1);
    T(s, d, { x: x + 0.25, y: 4.3, w: cw - 0.4, h: 2.3, fontSize: 13, color: GREY });
  });
}
section("Context");
{ // What agents can build
  const s = content("Coding agents already build whole applications", "Context",
    "To show how far these agents have come, here are three recent examples. At Anthropic, sixteen Claude agents working in parallel wrote a C compiler of one hundred thousand lines that can build the Linux kernel. At Cursor, hundreds of agents ran for about a week and wrote over a million lines to build a web browser. And one developer used Claude to write free versions of seven Adobe applications, including Photoshop and Premiere: this is ArtCraft, on the right. The pictures are real: on the left, Linux booting with the agents' compiler, in the middle the agents' browser rendering Google. Each source also reports limits: slow output, drift, early alpha. Notice how all three are judged: does it run? Nobody asks whether the code is well designed. That is where my thesis starts.");
  const shot = () => ({ shadow: { type: "outer", blur: 8, offset: 3, angle: 90, color: "000000", opacity: 0.3 } });
  const ex = [
    ["ccompiler_linux_boot.png", "100,000 lines", "A C compiler that boots Linux", "16 Claude agents in parallel, in Rust, for just under $20,000. Above: Linux booting with it.", "output slower than GCC with optimisations off", "Carlini, Anthropic, February 2026"],
    ["cursor_browser_google.png", "1 million+ lines", "A web browser from scratch", "Hundreds of agents for close to a week, 1,000 files. Above: its rendering of Google.", "agents drift and need periodic fresh starts", "Lin, Cursor, January 2026; screenshot by S. Willison"],
    ["artcraft_full.png", "7 applications", "Adobe-style apps, one developer", "Counterparts of Photoshop, Premiere, Lightroom and four more, written with Claude.", "an early alpha; a reviewer found tools that did not work", "Pearl, Gizmodo, October 2026"],
  ];
  const gap = 0.3, cw = (CW - 2 * gap) / 3, ih = 2.35;
  ex.forEach(([pic, big, h, d, lim, src], i) => {
    const x = X0 + i * (cw + gap);
    s.addImage({ path: IMG(pic.replace(".png", "_panel.png")), x, y: 1.45, w: cw, h: ih, ...shot() });
    T(s, big, { x, y: 3.95, w: cw, h: 0.55, fontFace: HEAD, fontSize: 26, bold: true, color: TEALD, valign: "middle" });
    T(s, h, { x, y: 4.5, w: cw, h: 0.38, fontSize: 15.5, bold: true, valign: "middle" });
    T(s, [t(d), { text: "  Limit: ", options: { bold: true, color: SLATE } }, { text: lim + ".", options: { color: SLATE, italic: true } }],
      { x, y: 4.9, w: cw, h: 0.95, fontSize: 12, color: GREY });
    T(s, src, { x, y: 5.8, w: cw, h: 0.25, fontSize: 9.5, italic: true, color: MUTED });
  });
  box(s, X0, 6.15, CW, 0.62, NAVY);
  T(s, [{ text: "All three are judged by one question: does it run? ", options: { bold: true, color: WHITE } }, { text: "Nobody asks whether the code is well designed. That is where this thesis starts.", options: { color: TEAL } }],
    { x: X0 + 0.3, y: 6.15, w: CW - 0.6, h: 0.62, fontSize: 15, valign: "middle" });
}
{ // Agents
  const s = content("Coding agents now open real pull requests", "Context",
    "These agents no longer just suggest the next line. You give them a task, they read the repository, write the code and open a pull request; the developer often only states the intent. I study three: Claude Code from Anthropic, which works from the terminal, the GitHub Copilot coding agent, and OpenAI Codex. The row at the bottom shows how crowded this field already is: Cursor, Devin, Google Jules, Windsurf, opencode, Gemini CLI and many more. Cursor, Devin and Google Jules are also in the AIDev dataset, but I left them out: Cursor has only 94 Java pull requests, most from three repositories, Devin has six, and Jules is new in this release, so its data cannot be checked against an earlier one.");
  const shot = (o) => ({ shadow: { type: "outer", blur: 6 + o, offset: 2 + o, angle: 90, color: "000000", opacity: 0.25 + o * 0.05 } });
  img(s, "claude_code.png", X0, 1.5, 3.6, 2.75, "left", "top", shot(0));
  s.addImage({ path: IMG("opencode_banner.png"), x: 4.45, y: 1.6, w: 2.45, h: 1.22, rotate: 3, ...shot(1) });
  img(s, "codex_cli.png", 2.55, 2.85, 4.1, 2.1, "left", "top", shot(1));
  T(s, "Claude Code, OpenAI Codex and the open-source opencode, all working from a terminal", { x: X0, y: 5.0, w: 6.5, h: 0.28, fontSize: 11, italic: true, color: GREY });
  const x = 7.4, w = 5.33;
  label(s, "Studied in this thesis", x, 1.5, w);
  const ag = [["s04_Logo_Claude_Code.png", "Claude Code", "Anthropic", "Works from the terminal: reads the repository, edits files, runs commands, opens pull requests."],
    ["s04_Logo_GitHub_Copilot_coding_agent.png", "GitHub Copilot coding agent", "GitHub", "Assigned a GitHub issue, it works in the cloud and returns a draft pull request."],
    ["s04_Logo_OpenAI_Codex.png", "OpenAI Codex", "OpenAI", "Cloud agent: runs each task in its own sandbox and proposes a pull request."]];
  ag.forEach(([logo, n, co, d], i) => {
    const y = 1.88 + i * 1.08;
    s.addImage({ path: IMG(logo), x, y: y + 0.05, w: 0.6, h: 0.6 });
    T(s, [b(n), { text: "   " + co, options: { color: TEALD, fontSize: 12 } }], { x: x + 0.8, y, w: w - 0.8, h: 0.32, fontSize: 16 });
    T(s, d, { x: x + 0.8, y: y + 0.35, w: w - 0.8, h: 0.62, fontSize: 13, color: GREY });
  });
  box(s, X0, 5.4, CW, 1.38, LIGHT);
  label(s, "Many more coding agents are in use today", X0 + 0.25, 5.5, 8, GREY);
  const more = [["cursor", "Cursor"], ["devin-color", "Devin"], ["jules", "Google Jules"], ["windsurf", "Windsurf"], ["opencode", "opencode"],
    ["geminicli-color", "Gemini CLI"], ["cline", "Cline"], ["kiro-color", "Kiro"], ["trae-color", "Trae"], ["amp-color", "Amp"],
    ["roocode", "Roo Code"], ["kilocode", "Kilo Code"], ["junie-color", "Junie"], ["qwen-color", "Qwen Code"], ["replit-color", "Replit"],
    ["lovable-color", "Lovable"], ["v0", "v0"], ["goose", "Goose"]];
  const st = (CW - 0.3) / more.length;
  more.forEach(([f, n], i) => {
    const xx = X0 + 0.15 + i * st;
    s.addImage({ path: IMG("agents/" + f + ".png"), x: xx + (st - 0.4) / 2, y: 5.85, w: 0.4, h: 0.4 });
    T(s, n, { x: xx, y: 6.3, w: st, h: 0.4, fontSize: 8.5, color: GREY, align: "center" });
  });
}
{ // Agents in well-known projects
  const s = content("Agent pull requests are merged into widely used projects", "Context",
    "This is not only small hobby projects. In AIDev, 6.2 million agent pull requests were merged, 81 percent of all of them, and 1,250 repositories with at least ten thousand stars received at least one merged agent pull request. Here are well-known projects with many merged agent pull requests: Visual Studio Code has 664, almost all from Copilot; Bun 655, mostly from Claude Code; the .NET runtime 621; ClickHouse 471; and also Deno, CockroachDB, pandas, Sentry, Grafana, Home Assistant, Next.js and CPython. So agent code now lives inside software that many people depend on, which is why its design matters.");
  const rows = [["microsoft/vscode", 664, "Copilot"], ["oven-sh/bun", 655, "Claude Code"], ["dotnet/runtime", 621, "Copilot"], ["ClickHouse/ClickHouse", 471, "Claude Code"],
    ["denoland/deno", 226, "Claude Code"], ["cockroachdb/cockroach", 206, "Claude Code"], ["pandas-dev/pandas", 155, "Claude Code"], ["getsentry/sentry", 152, "Cursor"],
    ["grafana/grafana", 139, "Claude Code"], ["home-assistant/core", 50, "Claude Code"], ["vercel/next.js", 45, "Cursor"], ["python/cpython", 16, "Claude Code"]];
  const rr = rows.slice().reverse();
  s.addChart(pres.charts.BAR, [{ name: "merged agent pull requests", labels: rr.map((r) => r[0] + "  (" + r[2] + ")"), values: rr.map((r) => r[1]) }],
    { x: X0, y: 1.45, w: 7.9, h: 5.35, barDir: "bar", barGapWidthPct: 45, chartColors: [NAVY],
      showValue: true, dataLabelPosition: "outEnd", dataLabelFontFace: BODY, dataLabelFontSize: 12, dataLabelColor: NAVY, dataLabelFormatCode: "#,##0",
      showLegend: false, catAxisLabelFontFace: BODY, catAxisLabelFontSize: 12, catAxisLabelColor: NAVY, catAxisLineShow: false,
      valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
      showTitle: true, title: "Merged agent pull requests per project (main agent)", titleFontFace: BODY, titleFontSize: 14, titleColor: NAVY });
  stat(s, 8.85, 1.5, 3.88, 1.6, "6.22 million", "agent pull requests merged: 80.9% of the 7.69 million in AIDev", { size: 32 });
  stat(s, 8.85, 3.25, 3.88, 1.6, "1,250", "repositories with at least 10,000 stars received a merged agent pull request", { size: 32 });
  T(s, "AIDev-7.6M, pull requests opened 24 Dec 2024 to 31 Mar 2026.", { x: 8.85, y: 5.05, w: 3.88, h: 0.6, fontSize: 11, italic: true, color: GREY });
}
{ // 4. Problem
  const s = content("The problem: tests pass, design is left unmeasured", "Context",
    "Today, agents are evaluated with benchmarks like HumanEval or SWE-bench. They check that the tests pass, for one function or one issue. But passing tests is not the same as good code. METR found that about half of the SWE-bench patches that pass the tests would not be merged by maintainers. SlopCodeBench found structural erosion growing in 77 percent of long agent runs. And structure is rarely compared across agents, even though the agent software itself has an effect, not only the model. That brings me to the question of this thesis.");
  const pts = [["Benchmarks measure function, not design.", "HumanEval, MBPP, BigCodeBench and SWE-bench ask whether tests pass, usually for one function or one issue."],
    ["Structural quality is rarely compared across agents.", "Studies ask language models to spot SOLID violations, analyse projects from one tool, or describe defects."],
    ["The agent matters, not only the model.", "The agent software has an effect of its own (Ben Sghaier et al., 2026), so choosing a tool means choosing an agent."]];
  pts.forEach(([h, d], i) => {
    const y = 1.7 + i * 1.65;
    num(s, i + 1, X0, y, 0.42);
    T(s, h, { x: X0 + 0.65, y: y - 0.02, w: 6.9, h: 0.4, fontSize: 17, bold: true, valign: "middle" });
    T(s, d, { x: X0 + 0.65, y: y + 0.45, w: 6.9, h: 0.8, fontSize: 15, color: GREY });
  });
  stat(s, 8.45, 1.5, 4.28, 2.45, "about half", "of SWE-bench Verified patches that pass the tests would not be merged by maintainers (METR, 2026)");
  stat(s, 8.45, 4.15, 4.28, 2.45, "77%", "of long-horizon agent trajectories show growing structural erosion (SlopCodeBench, 2026)");
}
function statement(kicker, mainText, accent, notes, visual, o = {}) {
  slideCount++;
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: currentSection });
  const tw = o.textW || 10.9, top = o.top || 1.55;
  T(s, kicker.toUpperCase(), { x: 1.0, y: top, w: tw, h: 0.4, fontSize: 14, bold: true, color: TEAL, charSpacing: 3 });
  T(s, mainText, { x: 1.0, y: top + 0.5, w: tw, h: o.mainH || 2.75, fontFace: HEAD, fontSize: o.size || 34, bold: true, color: WHITE, valign: "top" });
  T(s, accent, { x: 1.0, y: top + 0.5 + (o.mainH || 2.75) + 0.1, w: tw, h: 0.9, fontFace: HEAD, fontSize: 24, color: TEAL, valign: "top" });
  if (visual) visual(s);
  const cur = o.sec || "Context", runs = [];
  SECTIONS.forEach((n, i) => {
    runs.push({ text: n, options: { bold: n === cur, color: n === cur ? TEAL : "6B7785" } });
    if (i < SECTIONS.length - 1) runs.push({ text: "   /   ", options: { color: "4A5664" } });
  });
  T(s, runs, { x: X0, y: 6.98, w: 8, h: 0.3, fontSize: 10, valign: "middle" });
  s.addNotes(notes); SCRIPT.push([slideCount, "Statement: " + kicker.toUpperCase(), notes]);
  return s;
}
statement("The question of this thesis",
  "Does the code that coding agents contribute to real projects follow established object-oriented design principles, in addition to working?",
  "And do the agents differ in this respect?",
  "So this is the question of my thesis. Does the code that coding agents contribute to real projects follow established object-oriented design principles, in addition to working? And do the agents differ in this respect? To answer it I need a definition of good design, which is the next slide.",
  (s) => {
    const sh = (o) => ({ shadow: { type: "outer", blur: 14, offset: 6, angle: 90, color: "000000", opacity: o } });
    s.addImage({ path: IMG("pr_vscode_copilot.png"), x: 8.45, y: 1.25, w: 4.3, h: 2.15, rotate: -3, ...sh(0.55) });
    s.addImage({ path: IMG("pr_bun_claude.png"), x: 8.7, y: 3.6, w: 4.3, h: 2.15, rotate: 2.5, ...sh(0.6) });
    T(s, "Two merged agent pull requests from AIDev: Copilot in VS Code (#306586), Claude Code via the robobun account in Bun (#27952).",
      { x: 8.45, y: 5.95, w: 4.5, h: 0.6, fontSize: 11, italic: true, color: "AEB7C2" });
  }, { textW: 7.0, size: 28, mainH: 2.55, top: 1.55 });
section("State of the art");
{ // SOLID, the thesis figure (fig_solid_wheel.tex) re-rendered in the deck font and colours
  const s = content("What good design means: the SOLID principles", "State of the art",
    "To measure good design I use the five SOLID principles. Single Responsibility: a class should have one reason to change. Open/Closed: you add new behaviour without editing old code. Liskov Substitution: a subclass must be able to replace its parent. Interface Segregation: no class should be forced to implement methods it does not need. Dependency Inversion: depend on abstractions, and in practice, avoid cycles between modules. Under each card is the typical shape of a violation. The first two live inside one unit, a class; the last three are relations between units. A principle is about intent, so a program cannot see it directly. It can only see the structure a violation leaves behind. That is why I validate every detector later.");
  img(s, "fig_solid_wheel.png", X0, 1.4, CW, 4.45, "center", "top");
  box(s, X0, 6.0, CW, 0.78, TINT);
  T(s, [b("Each principle is a statement about intent. "), t("A detector can only see the structure that a violation usually leaves behind, so every result is first a statement about the detector.")],
    { x: X0 + 0.3, y: 6.0, w: CW - 0.6, h: 0.78, fontSize: 14.5, valign: "middle" });
}
function studyCards(s, cards) { // [image, big number, finding, where it stops, citation]
  const gap = 0.3, cw = (CW - 2 * gap) / 3, ih = 2.05;
  cards.forEach(([pic, big, find, stop, cite], i) => {
    const x = X0 + i * (cw + gap);
    box(s, x, 1.4, cw, 5.4, LIGHT);
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.18, y: 1.58, w: cw - 0.36, h: ih, fill: { color: WHITE }, line: { color: LINE, width: 0.75 } });
    img(s, pic, x + 0.22, 1.62, cw - 0.44, ih - 0.08, "center", "middle");
    T(s, cite, { x: x + 0.25, y: 3.75, w: cw - 0.5, h: 0.3, fontSize: 11.5, bold: true, color: SLATE });
    T(s, big, { x: x + 0.25, y: 4.05, w: cw - 0.5, h: 0.6, fontFace: HEAD, fontSize: 28, bold: true, color: TEALD, valign: "middle", fit: "shrink" });
    T(s, find, { x: x + 0.25, y: 4.7, w: cw - 0.5, h: 1.25, fontSize: 13, color: NAVY });
    hline(s, x + 0.25, 6.0, cw - 0.5, LINE, 1);
    T(s, [{ text: "Where it stops: ", options: { bold: true, color: RED } }, { text: stop, options: { color: GREY } }],
      { x: x + 0.25, y: 6.07, w: cw - 0.5, h: 0.65, fontSize: 12 });
  });
}
{ // key studies, part 1: what agents do to code
  const s = content("State of the art: agent code passes tests, yet its design suffers", "State of the art",
    "Three studies show what agents do to code. METR asked maintainers to review SWE-bench Verified patches that pass the tests: about half would not be merged, and the maintainer verdict sits about 24 points below the automated score. SlopCodeBench follows 15 agents through long iterative tasks: structural erosion rises in 77 percent of the trajectories. And Kashif and colleagues generated large projects with Cursor: 91 percent functionally correct, yet more than four thousand design issues reported by CodeScene and SonarQube. Each study stops somewhere: a merge verdict with no design measure, benchmark tasks, or a single tool.");
  studyCards(s, [
    ["paper_metr_fig1.png", "about 1 in 2", "SWE-bench Verified patches that pass the tests would not be merged by maintainers; maintainers sit about 24 points below the automated grader.", "a merge verdict, no design measure.", "Whitfill et al. (METR), 2026"],
    ["paper_slopcode.png", "77%", "of agent trajectories show rising structural erosion: 15 agents, 36 problems, 196 checkpoints; agent code is 2.3× more verbose.", "iterative benchmark tasks; not SOLID-specific.", "Orlanski et al. (SlopCodeBench), 2026"],
    ["paper_kashif.png", "91% correct", "Cursor-generated projects (16,965 lines on average) still carry 1,305 CodeScene and 3,193 SonarQube design issues.", "one tool; no comparison between agents.", "Kashif et al., 2026"],
  ]);
}
{ // key studies, part 2: measuring design and comparing agents
  const s = content("State of the art: measuring design, and comparing agents", "State of the art",
    "Three more studies are closest to my method. Pehlivan and colleagues prompted four language models to detect SOLID violations in 240 validated examples: Single Responsibility is the easiest to detect and Dependency Inversion the hardest. The NITR benchmark tests whether agent edits keep code maintainable: only 4.3 percent success on dependency control and 15.2 percent on responsibility decomposition, over 21 C++ probes. And Cynthia and colleagues used the same AIDev dataset as me: on 1,210 merged bug-fix pull requests, the differences between agents largely vanish once you normalise by the amount of code changed. Again, each stops short: curated examples, benchmark tasks in one language, or merged bug fixes only.");
  studyCards(s, [
    ["paper_pehlivan.png", "240 examples", "Four language models detecting SOLID violations: SRP is the easiest, DIP the hardest, and accuracy falls as code grows more complex.", "curated examples, not agent contributions.", "Pehlivan et al., ASE 2025"],
    ["paper_nitr.png", "4.3% / 15.2%", "success of agents on dependency control and on responsibility decomposition, over 21 curated C++ repository probes.", "benchmark tasks in one language (C++).", "Zhu, Haichao et al. (NITR), 2026"],
    ["paper_cynthia.png", "1,210 PRs", "merged agent bug-fix pull requests in AIDev, scored with SonarQube: agent differences largely vanish after normalising by churn.", "merged bug fixes only, Python only.", "Cynthia et al., MSR 2026"],
  ]);
}
{ // comparative table, concise version of tab:comparative-synthesis
  const s = content("State of the art: comparison with this thesis", "State of the art",
    "This table puts the closest studies side by side with this thesis. Each one evaluates something different, and each stops somewhere: curated examples, one tool, benchmark tasks, merged pull requests only, or smells instead of principles. The last row is this thesis: three agents on real pull requests, merged, rejected and open, five SOLID detectors measured as a before and after difference, and every detector checked for precision and recall, in Java and in Python.");
  const st = (x) => ({ text: x, options: { bold: true } });
  const me = (x) => ({ text: x, options: { bold: true, color: TEALD, fill: { color: TINT } } });
  table(s, [["Study", "Systems evaluated", "What is measured", "Where it stops"]], [
    [st("Pehlivan et al., 2025"), "4 LLMs", "SOLID detection, 240 examples", "Curated examples only"],
    [st("Kashif et al., 2026"), "Cursor", "Design issues, generated projects", "One tool; no comparison"],
    [st("Lu et al. (ProjDevBench), 2026"), "6 coding agents", "Tests and LLM code review", "20 problems; no principles"],
    [st("Whitfill et al. (METR), 2026"), "Agents on SWE-bench", "Maintainer merge decisions", "Merge verdict only"],
    [st("Zhu, Haichao et al. (NITR), 2026"), "Agents", "Probes with a structural oracle", "21 C++ benchmark tasks"],
    [st("Orlanski et al. (SlopCodeBench), 2026"), "15 agents", "Verbosity and erosion over time", "Benchmark tasks; not SOLID"],
    [st("Zhu, Yuecai et al., 2026"), "LLM and agent projects", "Code and architecture smells", "Smells, not principles"],
    [st("Cynthia et al., 2026"), "AIDev bug-fix PRs", "SonarQube issues introduced", "Merged bug fixes only"],
    [me("This thesis"), me("3 agents, 9,191 real PRs"), me("5 SOLID detectors, before/after delta"), me("Detectors validated on 2,475 entities")],
  ], { y: 1.4, colW: [3.75, 2.55, 3.25, 2.58], rowH: 0.5, fontSize: 14 });
}
statement("The gap",
  "None of these studies measures SOLID adherence across several agents on real contributions, and none checks how far its detector can be trusted.",
  "This thesis does both, in Java and in Python.",
  "And this is the gap. None of these studies measures SOLID adherence across several agents on real contributions, and none checks how far its detector can be trusted. This thesis does both, in Java and in Python: three agents, 9,191 real pull requests that could be analysed, and 2,475 entities read by the judge to check the detectors.",
  (s) => {
    const chips = [["3", "agents compared on one corpus"], ["9,191", "real pull requests analysed, Java and Python"], ["2,475", "entities judged to validate the detectors"]];
    const cw = 3.55;
    chips.forEach(([big, lab], i) => {
      const x = 1.0 + i * (cw + 0.25), y = 5.05;
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: cw, h: 1.45, fill: { color: "2A3644", transparency: 0 }, line: { color: "3C4A5A", width: 0.75 } });
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.07, h: 1.45, fill: { color: TEAL }, line: { color: TEAL } });
      T(s, big, { x: x + 0.3, y: y + 0.12, w: cw - 0.45, h: 0.7, fontFace: HEAD, fontSize: 34, bold: true, color: WHITE, valign: "middle" });
      T(s, lab, { x: x + 0.3, y: y + 0.85, w: cw - 0.45, h: 0.5, fontSize: 14, color: "AEB7C2", valign: "top" });
    });
  }, { textW: 11.3, size: 32, mainH: 2.3, top: 1.2, sec: "State of the art" });
function threeLimits(s) {
  const g =[["Real contributions at scale", "Tests on functions and single issues, small task sets (20 problems, 21 probes) or newly generated projects, mostly in one language. Rejected and open work is ignored.", "4,245 Java and 4,946 Python pull requests from AIDev: merged, rejected and open."],
    ["Validity of the detectors", "Language-model studies report accuracy on curated examples; tool studies count issues without checking that each one violates the principle.", "One deterministic detector per principle, with precision and recall measured and compared with published analysers."],
    ["Agent-level comparison", "The model is varied and the agent treated as fixed. AIDev studies look at merge rates, bug fixes and maintenance, not SOLID adherence.", "Three agents on one shared corpus, per principle, adjusting for change size, repository and time."]];
  const cw = (CW - 0.5) / 3;
  g.forEach(([h, lit, us], i) => {
    const x = X0 + i * (cw + 0.25);
    box(s, x, 1.5, cw, 4.6, LIGHT);
    num(s, i + 1, x + 0.3, 1.75, 0.42);
    T(s, h, { x: x + 0.85, y: 1.72, w: cw - 1.05, h: 0.5, fontSize: 16, bold: true, valign: "middle" });
    label(s, "In the literature", x + 0.3, 2.45, cw - 0.6, GREY);
    T(s, lit, { x: x + 0.3, y: 2.75, w: cw - 0.6, h: 1.45, fontSize: 13, color: GREY });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.15, y: 4.25, w: cw - 0.3, h: 1.7, fill: { color: WHITE }, line: { color: WHITE }, rectRadius: 0.05 });
    label(s, "In this thesis", x + 0.3, 4.38, cw - 0.6);
    T(s, us, { x: x + 0.3, y: 4.68, w: cw - 0.6, h: 1.2, fontSize: 14, bold: true });
  });
  T(s, [b("Unit of analysis: "), t("one pull request.   "), b("Object of measurement: "), t("what that pull request did to the design of the code it touched.")],
    { x: X0, y: 6.3, w: CW, h: 0.4, fontSize: 14, valign: "middle" });
}
{ // 7. RQs
  const s = content("Two research questions", "State of the art",
    "This gives two research questions. RQ1: do coding agents differ in how well their pull requests follow the five SOLID principles, and how many of the problems in the code they touch do they introduce themselves, in Java and in Python? It covers the agents, the outcomes merged, rejected or open, where the risk lives, and both languages. RQ2: can SOLID adherence be measured at scale with deterministic detectors, how precise and complete are they, and how well do they agree with established tools? My unit of analysis is one pull request: what that pull request did to the design of the code it touched. The study is observational, so the results are associations, not causal claims.");
  const rq = [["RQ1", "Adherence and differentiation", "Do coding agents differ in how well their pull requests adhere to the five SOLID principles, and how many of the design problems in the code they touch do they introduce themselves, in Java and in Python?",
    [["Agents", "Different footprints once repository and change size are controlled?"], ["Outcomes", "Merged, rejected, open: does the merge decision filter on design?"], ["Locus of risk", "Violations present against violations introduced"], ["Both languages", "Only results that hold in Java and Python count as general"]]],
    ["RQ2", "Measurability", "Can SOLID adherence be measured at repository scale with deterministic structural detectors, how precise and complete are these detectors, and how well do they agree with established analysers?",
    [["Precision and recall", "Per principle, weighted by stratum: 2,475 labelled entities (1,495 Java, 980 Python)"], ["Published analysers", "Java detectors against CK, PMD and DesigniteJava on the same source trees"]]]];
  T(s, [b("Unit of analysis: "), t("one pull request.   "), b("Object of measurement: "), t("what that pull request did to the design of the code it touched.")],
    { x: X0, y: 6.42, w: CW, h: 0.4, fontSize: 14, valign: "middle" });
  rq.forEach(([k, h, q, chips], i) => {
    const y = 1.45 + i * 2.5;
    box(s, X0, y, CW, 2.38, LIGHT);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: X0 + 0.3, y: y + 0.28, w: 1.0, h: 0.5, fill: { color: NAVY }, line: { color: NAVY }, rectRadius: 0.05 });
    T(s, k, { x: X0 + 0.3, y: y + 0.28, w: 1.0, h: 0.5, fontFace: HEAD, fontSize: 17, bold: true, color: TEAL, align: "center", valign: "middle" });
    T(s, h, { x: X0 + 1.55, y: y + 0.28, w: 9, h: 0.5, fontSize: 18, bold: true, valign: "middle" });
    T(s, q, { x: X0 + 1.55, y: y + 0.8, w: CW - 1.9, h: 0.7, fontSize: 14.5 });
    const n = chips.length, cw = (CW - 1.85 - (n - 1) * 0.15) / n;
    chips.forEach(([ch, d], j) => {
      const x = X0 + 1.55 + j * (cw + 0.15);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: y + 1.52, w: cw, h: 0.8, fill: { color: WHITE }, line: { color: WHITE }, rectRadius: 0.04 });
      T(s, [{ text: ch, options: { bold: true, color: TEALD, breakLine: true } }, { text: d, options: { color: GREY } }], { x: x + 0.12, y: y + 1.55, w: cw - 0.24, h: 0.74, fontSize: 11, valign: "middle" });
    });
  });
}

section("Method");
{ // AIDev dataset
  const s = content("Data source: the AIDev dataset", "Method",
    "My data come from AIDev, built by Hao Li, Haoxiang Zhang and Ahmed Hassan at the SAIL lab, Queen's University in Canada. It records pull requests opened by six coding agents on public GitHub. The figure on the left, from the dataset card, shows how fast it grows: OpenAI Codex alone passes three and a half million pull requests. The dataset is released in versions; I use version five, AIDev-7.6M, with a cutoff of 31 March 2026: 7,685,281 pull requests in 957,209 repositories. It is a reference dataset for the field: the MSR 2026 Mining Challenge accepted 62 papers built on it. I use the complete master tables, not the subset of repositories with more than 100 stars.");
  img(s, "aidev_growth.png", X0, 1.45, 5.5, 4.75, "left", "top");
  T(s, "Cumulative agent pull requests, Dec 2024 to Apr 2026 (figure from the AIDev dataset card)", { x: X0, y: 6.3, w: 5.5, h: 0.45, fontSize: 10.5, italic: true, color: GREY });
  const x = 6.4, w = 6.33;
  box(s, x, 0.55, w, 2.4, LIGHT); // author's layout (2026-11-24): taller box with a photo of the first author
  label(s, "Built by", x + 0.25, 0.75, 3, TEALD);
  s.addImage({ path: IMG("aidev_author.png"), x: x + 0.25, y: 0.96, w: 0.85, h: 0.85 });
  T(s, [{ text: "Hao Li, Haoxiang Zhang, Ahmed E. Hassan", options: { bold: true, fontSize: 15, breakLine: true } },
    { text: "SAIL, Queen's University, Canada   ·   arXiv:2507.15003   ·   CC BY 4.0", options: { color: GREY, fontSize: 12, breakLine: true } },
    { text: "Used by the MSR 2026 Mining Challenge: 62 accepted papers", options: { color: GREY, fontSize: 12 } }],
  { x: x + 0.25, y: 1.88, w: w - 0.5, h: 1.0 });
  // version timeline
  const vs = [["v3", "earlier release", LIGHT, NAVY], ["v4", "AIDev-2.7M, cutoff Nov 2025", LIGHT, NAVY], ["v5", "AIDev-7.6M, cutoff 31 Mar 2026, used here", NAVY, WHITE]];
  const vw = (w - 0.4) / 3;
  vs.forEach(([v, d, fill, col], i) => {
    const xx = x + i * (vw + 0.2);
    box(s, xx, 3.12, vw, 0.95, fill);
    T(s, [{ text: v, options: { bold: true, fontFace: HEAD, fontSize: 16, color: i === 2 ? TEAL : TEALD, breakLine: true } }, { text: d, options: { fontSize: 11, color: col } }],
      { x: xx + 0.15, y: 3.15, w: vw - 0.3, h: 0.9, valign: "middle" });
    if (i < 2) T(s, "→", { x: xx + vw - 0.02, y: 3.12, w: 0.24, h: 0.95, fontSize: 14, color: MUTED, align: "center", valign: "middle" });
  });
  const r = (v) => ({ text: v, options: { align: "right" } });
  const yes = { text: "studied", options: { bold: true, color: TEALD } };
  table(s, [["Agent in AIDev-7.6M", { text: "pull requests", options: { align: "right" } }, { text: "merged", options: { align: "right" } }, "here"]], [
    ["OpenAI Codex", r("3,844,602"), r("86.2%"), yes], ["GitHub Copilot", r("1,581,924"), r("69.9%"), yes], ["Claude Code", r("1,567,100"), r("88.0%"), yes],
    ["Cursor", r("317,453"), r("57.4%"), ""], ["Google Jules", r("296,411"), r("63.4%"), ""], ["Devin", r("77,791"), r("59.6%"), ""],
    [{ text: "Total", options: { bold: true } }, { text: "7,685,281", options: { align: "right", bold: true } }, { text: "80.9%", options: { align: "right", bold: true } }, ""],
  ], { x, y: 4.2, w, colW: [2.23, 1.65, 1.2, 1.25], rowH: 0.3, fontSize: 13, pad: [0.03, 0.12, 0.03, 0.12] });
}
B("Method", "Corpus: two languages, three agents, three outcomes", (s) => {
  const g = (txt) => ({ text: txt, options: { group: true } });
  const tot = (x) => ({ text: x, options: { bold: true } });
  table(s, [["Analysable pull requests", "merged", "rejected", "open", "total"]], [
    [g("Java"), g(""), g(""), g(""), g("4,245")],
    ["Claude Code", "603", "296", "210", tot("1,109")], ["GitHub Copilot", "1,491", "653", "222", tot("2,366")], ["OpenAI Codex", "479", "228", "63", tot("770")],
    [g("Python"), g(""), g(""), g(""), g("4,946")],
    ["Claude Code", "940", "540", "182", tot("1,662")], ["GitHub Copilot", "885", "407", "178", tot("1,470")], ["OpenAI Codex", "1,069", "549", "196", tot("1,814")],
  ].map((r) => r.map((c, i) => {
    if (i === 0) return c;
    if (typeof c === "string") return { text: c, options: { align: "right" } };
    return { text: c.text, options: { ...c.options, align: "right" } };
  })),
  { x: X0, y: 1.5, w: 7.3, colW: [2.7, 1.15, 1.15, 1.15, 1.15], rowH: 0.47, fontSize: 15 });
  T(s, "Curated: 6,956 Java and 7,050 Python pull requests. Analysable: before and after code recovered, and the change touches source files of the language.",
    { x: X0, y: 6.15, w: 7.3, h: 0.55, fontSize: 11.5, italic: true, color: GREY });
  stat(s, 8.35, 1.5, 4.38, 1.9, "4,245 / 4,946", "analysable pull requests, Java / Python", { size: 36 });
  const f = ["≥25 stars, permissive licence", "Merged drawn 2:1 against rejected, within each agent", "Python also stratified by repository: no repository gives more than 0.4% of a cell"];
  f.forEach((d, i) => {
    const y = 3.65 + i * 0.95;
    s.addShape(pres.shapes.OVAL, { x: 8.4, y: y + 0.08, w: 0.2, h: 0.2, fill: { color: TEAL }, line: { color: TEAL } });
    T(s, d, { x: 8.8, y, w: 3.93, h: 0.85, fontSize: 14 });
  });
});
{ // pipeline, the thesis figure (fig_pipeline.tex) re-rendered in the deck font and colours
  const s = content("One pipeline, from AIDev to validated rates", "Method",
    "This is the whole pipeline, the same figure as in the thesis. Lane A, the corpus: AIDev, then the filters on language, stars and licence, then a sample balanced on three agents and three outcomes: 6,956 Java and 7,050 Python pull requests. Lane B, measurement: for each pull request I recover the code before and after, trying four methods in order; the facts are extracted once, with JavaParser for Java and the ast module for Python, and the five detectors run on both versions. 4,245 Java and 4,946 Python pull requests are analysable. Lane C, validation: a stratified sample, an audit gate that hides the verdict, a reading judge that labels each entity with a reason, and then precision and weighted recall. In parallel, three published tools check the Java detectors, and a joint model estimates the agent effects. Everything ran on one laptop.");
  const o = img(s, "fig_pipeline.png", X0, 1.38, 9.0, 5.45, "left", "top");
  const x = o.x + o.w + 0.3, w = X0 + CW - x;
  const st = [["A", "Corpus", "AIDev-7.6M, filtered and balanced: 3 agents × 3 outcomes"],
    ["B", "Measurement", "before and after code, facts extracted once, five detectors on both"],
    ["C", "Validation", "audit gate, reading judge, precision and weighted recall; published tools and a joint model"]];
  st.forEach(([k, h, d], i) => {
    const y = 1.45 + i * 1.5;
    num(s, k, x, y, 0.42, NAVY);
    T(s, h, { x: x + 0.55, y: y - 0.02, w: w - 0.55, h: 0.45, fontSize: 16, bold: true, valign: "middle" });
    T(s, d, { x: x + 0.55, y: y + 0.45, w: w - 0.55, h: 0.95, fontSize: 12.5, color: GREY });
  });
  box(s, x, 6.0, w, 0.8, LIGHT);
  T(s, "One laptop: Ryzen 5 5600H, 16 GB RAM, no GPU, no cloud", { x: x + 0.15, y: 6.0, w: w - 0.3, h: 0.8, fontSize: 11.5, color: GREY, valign: "middle" });
}
{ // intra-unit against inter-unit, the thesis figure (fig_intra_inter.tex)
  const s = content("Where a violation lives decides what one pull request can introduce", "Method",
    "Before measuring, one distinction matters. Single Responsibility and Open/Closed live inside one unit, a class: one pull request can write the whole class, so it can create the violation on its own. Liskov, Interface Segregation and Dependency Inversion live in a relation between units, a subclass and its parent, a contract and its implementers, two modules. Each side is usually written by a different change, so these violations build up over many changes. This is why I count, for every principle, both the violations present in the touched code and the ones the pull request introduced.");
  img(s, "fig_intra_inter.png", X0, 1.4, CW, 4.05, "center", "top");
  const cw = (CW - 0.3) / 2;
  [[PC.SRP, "Inside one unit: SRP, OCP", "Scored on the classes the pull request touched; for SRP, classes the agent authored are reported apart from those it edited."],
   [PC.DIP, "Between units: LSP, ISP, DIP", "A pull request can close a relation that an older change opened, so violations present and violations introduced are counted apart."]]
    .forEach(([c, h, d], i) => {
      const x = X0 + i * (cw + 0.3);
      box(s, x, 5.6, cw, 1.18, LIGHT);
      s.addShape(pres.shapes.RECTANGLE, { x, y: 5.6, w: 0.08, h: 1.18, fill: { color: c }, line: { color: c } });
      T(s, [{ text: h, options: { bold: true, breakLine: true } }, { text: d, options: { color: GREY } }], { x: x + 0.3, y: 5.6, w: cw - 0.45, h: 1.18, fontSize: 13, valign: "middle", paraSpaceAfter: 3 });
    });
}
{ // the delta, with the thesis's worked example (fig_delta_harness.tex)
  const s = content("Only the difference is charged to the pull request", "Method",
    "This is the key idea of the method: the before and after delta. Step one, recover the code before and after the pull request. Step two, run the same detector on both. Step three, charge the pull request only with what is new. The figure is a real case of the rule for Dependency Inversion. Before the pull request, modules a, b, c and d have no cycle. The pull request edits a and c and adds one import from c to a. After it, a, b and c form a cycle, and every new pair in that cycle involves a module the request touched, so the flag is charged to this pull request. A problem that existed before the agent arrived is not charged to it. This is what separates violations present from violations introduced.");
  const steps = [["1", "Recover the code before and after", "four methods tried in order"], ["2", "Run the same detector on both", "one parse, five detectors"], ["3", "Charge only what is new", "and only if it touches a changed file"]];
  const sw = (CW - 0.6) / 3;
  steps.forEach(([k, h, d], i) => {
    const x = X0 + i * (sw + 0.3);
    box(s, x, 1.38, sw, 0.78, i === 2 ? NAVY : LIGHT);
    num(s, k, x + 0.18, 1.56, 0.42, i === 2 ? TEALD : NAVY);
    T(s, [{ text: h, options: { bold: true, color: i === 2 ? WHITE : NAVY, breakLine: true } }, { text: d, options: { color: i === 2 ? "D5DCE4" : GREY, fontSize: 11.5 } }],
      { x: x + 0.75, y: 1.38, w: sw - 0.9, h: 0.78, fontSize: 14, valign: "middle" });
    if (i < 2) arrow(s, x + sw + 0.04, 1.77, 0.22, 0, TEALD, 2);
  });
  img(s, "fig_delta_harness.png", X0, 2.32, CW, 3.95, "center", "top");
  box(s, X0, 6.32, CW, 0.5, TINT);
  T(s, [b("A problem that existed before the agent arrived is not charged to it. "), t("Worked example: Dependency Inversion, a new import cycle.")],
    { x: X0 + 0.3, y: 6.32, w: CW - 0.6, h: 0.5, fontSize: 14, valign: "middle" });
}
{ // the SOLID proxies
  const s = content("The SOLID proxies: one deterministic detector per principle", "Method",
    "These are the SOLID proxies, one deterministic detector per principle. Single Responsibility uses a God Class rubric: six size, complexity and cohesion metrics, flagged when at least two thresholds are crossed, and suppressed when the methods share a vocabulary. Open/Closed looks for long type or tag switches, suppressed when the subject is an enumeration. Liskov compares an override with its nearest ancestor; refused bequest, an override that only throws, is the strongest signal. Interface Segregation looks at wide contracts and forced stubs. Dependency Inversion detects new cycles in the import graph, with Tarjan's algorithm. Every threshold was set from each corpus's own distribution before any label existed.");
  const P = (k, n) => ({ text: [{ text: k, options: { bold: true, color: PC[k], fontSize: 16, breakLine: true } }, { text: n, options: { color: GREY, fontSize: 12 } }], options: {} });
  table(s, [["Principle", "What a violation looks like", "Detector", "Where it lives"]], [
    [P("SRP", "Single Responsibility"), "God Class: one class doing several unrelated jobs", "Six size, complexity and cohesion metrics, at least two crossed; suppressed when the methods share a vocabulary", "inside one unit"],
    [P("OCP", "Open/Closed"), "A type or tag switch that is edited for every new variant", "Dispatch-chain width; suppressed when the subject is an enumeration", "inside one unit"],
    [P("LSP", "Liskov Substitution"), "An override that cannot stand in for its base method", "Override against its nearest ancestor: refused bequest, strengthened precondition, weakened postcondition", "between units"],
    [P("ISP", "Interface Segregation"), "A wide contract that forces stubs on its implementers", "Contract width and implementer stub ratio; a forced stub is direct evidence", "between units"],
    [P("DIP", "Dependency Inversion"), "Modules that depend on each other in cycles", "New cycles in the import graph, before against after (Tarjan)", "between units"],
  ], { y: 1.5, colW: [2.4, 3.4, 4.73, 1.6], rowH: [0.45, 0.86, 0.86, 0.86, 0.86, 0.86], fontSize: 14 });
  T(s, "A proxy sees the structure a violation leaves behind, so each detector is validated against a reader before its rates are used.", { x: X0, y: 6.35, w: CW, h: 0.4, fontSize: 14, color: GREY, valign: "middle" });
}
B("Validation", "Each detector is checked by a judge that never sees its verdict", (s) => {
  const flow = [["Population", "every entity the detector scored, e.g. Java LSP: 574 flagged, 25,594 unflagged", WHITE, LINE, NAVY],
    ["Stratified sample", "100 flagged + 100 unflagged, seed recorded", WHITE, LINE, NAVY],
    ["Audit gate", "every row traces to its source; nothing reveals the verdict", WHITE, RED, RED],
    ["Reading judge", "reads the source, writes a label and a reason", WHITE, LINE, NAVY],
    ["Score", "precision on the flagged side; recall weighted by stratum size", NAVY, NAVY, TEAL]];
  const n = flow.length, fg = 0.35, fw = (CW - (n - 1) * fg) / n, fy = 1.5, fh = 1.4;
  flow.forEach(([h, d, fill, edge, hc], i) => {
    const x = X0 + i * (fw + fg);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: fy, w: fw, h: fh, fill: { color: fill }, line: { color: edge, width: edge === RED ? 2 : 1.25 }, rectRadius: 0.06 });
    T(s, [{ text: h, options: { bold: true, fontSize: 15.5, color: hc, breakLine: true } }, { text: d, options: { fontSize: 12, color: fill === NAVY ? "D5DCE4" : GREY } }],
      { x: x + 0.18, y: fy + 0.12, w: fw - 0.36, h: fh - 0.24, valign: "top", paraSpaceAfter: 5 });
    if (i < n - 1) arrow(s, x + fw + 0.04, fy + fh / 2, fg - 0.08, 0, TEALD, 2);
  });
  const cards = [["Holdout (LSP, ISP)", "A second sample with a new seed, excluding every row judged before. A rule derived from false positives is trusted only after it holds here."],
    ["Census (Java DIP, Python ISP)", "When a detector raises few flags, every flag is judged: 195 and 80. Precision is then exact, with no sampling interval."],
    ["Why recall is weighted", "Each sample is half flagged; the corpus is not. Weighting by the real stratum sizes avoids a large error: Java LSP reads 0.966 unweighted, 0.386 weighted."]];
  const cw = (CW - 0.5) / 3;
  cards.forEach(([h, d], i) => {
    const x = X0 + i * (cw + 0.25), y = 3.15;
    box(s, x, y, cw, 2.45, LIGHT);
    label(s, h, x + 0.25, y + 0.2, cw - 0.5, i === 2 ? TEALD : SLATE);
    T(s, d, { x: x + 0.25, y: y + 0.55, w: cw - 0.5, h: 1.8, fontSize: 14.5, color: NAVY });
  });
  stat(s, X0, 5.85, 3.3, 0.95, "2,475", "", { size: 28, bigH: 0.6 });
  T(s, "entities judged: 1,495 Java and 980 Python, each with a written reason. The judge reads the source and never sees the detector's verdict.",
    { x: 4.2, y: 5.85, w: 8.53, h: 0.95, fontSize: 15, valign: "middle" });
});

{ // Equations behind the numbers
  const s = content("The four formulas behind every number", "Method",
    "Four formulas produce every number in the results. Precision: of the flags a detector raises, the share the judge confirms. Recall: of the real violations, the share the detector finds; because each sample is half flagged while the corpus is not, each stratum is weighted by its real size. For Java Liskov, ignoring the weights would give 0.966 instead of 0.386. The corrected rate multiplies the raw flag rate by the precision, so an imprecise detector is not taken at face value: Python Single Responsibility goes from 11.6 to 1.3 percent. And the joint model explains a flag by the agent, the size of the change and time, with pull requests clustered by repository.");
  const cw = (CW - 0.25) / 2, ch = 2.5;
  const card = (i, title, build, expl) => {
    const x = X0 + (i % 2) * (cw + 0.25), y = 1.45 + Math.floor(i / 2) * (ch + 0.2);
    box(s, x, y, cw, ch, LIGHT);
    num(s, i + 1, x + 0.25, y + 0.22, 0.38);
    T(s, title, { x: x + 0.8, y: y + 0.18, w: cw - 1.0, h: 0.45, fontSize: 16, bold: true, valign: "middle" });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.25, y: y + 0.75, w: cw - 0.5, h: 0.95, fill: { color: WHITE }, line: { color: WHITE }, rectRadius: 0.04 });
    build(x + 0.4, y + 0.8, cw - 0.8, 0.85);
    T(s, expl, { x: x + 0.25, y: y + 1.78, w: cw - 0.5, h: 0.65, fontSize: 12, color: GREY, valign: "top" });
  };
  const mathText = (txt) => (x, y, w, h) => T(s, txt, { x, y, w, h, fontFace: "Cambria Math", fontSize: 22, color: NAVY, align: "center", valign: "middle" });
  card(0, "Precision", mathText("precision = TP / (TP + FP)"),
    "Of the flags a detector raises, the share the judge confirms as real violations. Measured on the sampled flags of each principle, or on every flag in a census.");
  card(1, "Weighted recall", (x, y, w, h) => img(s, "s64_Picture_67.png", x, y, w, h, "center", "middle"),
    "Of the real violations, the share the detector finds. N = population, n = sample, f = flagged, u = unflagged. Java LSP: 0.966 unweighted, 0.386 weighted.");
  card(2, "Corrected rate", mathText("corrected rate = flag rate × precision"),
    "An imprecise detector is not taken at face value. Python SRP: 11.6% × 0.110 = 1.3%. Java DIP: 4.6% × 0.892 = 4.1%.");
  card(3, "Joint model (GEE)", (x, y, w, h) => { img(s, "s31_Picture_66.png", x, y, w, h / 2, "center", "middle"); img(s, "s31_Picture_67.png", x, y + h / 2, w, h / 2, "center", "middle"); },
    "β_agent compares each agent with Copilot; β₁ is change size, reported as odds per doubling of files; pull requests are clustered by repository.");
}
{ // tools: analysis toolchain (thesis tab:toolchain), environment (tab:environment), research tools (tab:research-tools)
  const s = content("Tools: everything runs from source, on one laptop", "Method",
    "These are the tools. For the analysis: JavaParser with its symbol solver, version 3.25.10, builds Java parse trees with resolved types; for Python, the standard ast module. git recovers the code before and after each pull request, and the GitHub API fills in commits missing from the dataset. statsmodels fits the joint model. Three published analysers, CK, PMD and DesigniteJava, are the second check on the Java detectors. A language model of the Claude family is the reading judge; it writes labels only, and every number is computed by a deterministic script. No tool needs a build: every Java tool runs on a bare source tree. For the project itself: Python 3.11 and Java 17, VS Code as the editor, Git and GitHub for version control, Zotero for references, and MiKTeX with XeTeX for the thesis. Everything ran on one laptop with 16 gigabytes of memory, no GPU and no cloud.");
  const ICON = (f) => path.join(__dirname, "img", "tools", f);
  const cardH = 5.4, y0 = 1.4, gap = 0.25, cw = (CW - 2 * gap) / 3;
  const cols = [
    ["Analysis pipeline", NAVY, [
      ["openjdk.png", "JavaParser + SymbolSolver 3.25.10", "Java parse trees with resolved types"],
      ["python.png", "Python ast (standard library)", "Python parse trees, same fact record"],
      ["git.png", "git, GitHub REST and GraphQL API", "before/after trees; missing commits"],
      ["pandas.png", "pandas, pyarrow, statsmodels 0.15.0", "result tables; GEE joint model"]]],
    ["Validation", TEALD, [
      [null, "CK 0.7.0", "per-class metrics, convergent validity"],
      [null, "PMD 7.7.0", "GodClass and size rules"],
      [null, "DesigniteJava 1.1.2", "design smells, Java"],
      [null, "Reading judge: Claude-family LLM", "labels with reasons; never sees the verdict"]]],
    ["Project and writing", SLATE, [
      ["vscode.png", "VS Code", "editor for pipeline, scripts and thesis"],
      ["github.png", "Git and GitHub", "version control and hosting"],
      ["zotero.png", "Zotero", "reference manager"],
      ["latex.png", "MiKTeX 25.12, XeTeX, latexmk", "thesis compilation"]]],
  ];
  cols.forEach(([h, c, rows], i) => {
    const x = X0 + i * (cw + gap);
    box(s, x, y0, cw, cardH, LIGHT);
    s.addShape(pres.shapes.RECTANGLE, { x, y: y0, w: cw, h: 0.09, fill: { color: c }, line: { color: c } });
    label(s, h, x + 0.25, y0 + 0.25, cw - 0.5, c);
    rows.forEach(([icon, name, role], j) => {
      const y = y0 + 0.7 + j * 1.15;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.2, y, w: cw - 0.4, h: 1.0, fill: { color: WHITE }, line: { color: LINE, width: 0.75 }, rectRadius: 0.05 });
      if (icon) {
        const f = ICON(icon), b2 = fs.readFileSync(f), iw = b2.readUInt32BE(16), ih = b2.readUInt32BE(20), r = iw / ih;
        let w = 0.62, hh = w / r; if (hh > 0.62) { hh = 0.62; w = hh * r; }
        s.addImage({ path: f, x: x + 0.32 + (0.62 - w) / 2, y: y + (1.0 - hh) / 2, w, h: hh });
      } else {
        s.addShape(pres.shapes.OVAL, { x: x + 0.38, y: y + 0.27, w: 0.46, h: 0.46, fill: { color: c }, line: { color: c } });
        T(s, String(j + 1), { x: x + 0.38, y: y + 0.27, w: 0.46, h: 0.46, fontSize: 13, bold: true, color: WHITE, align: "center", valign: "middle" });
      }
      T(s, [{ text: name, options: { bold: true, breakLine: true } }, { text: role, options: { color: GREY, fontSize: 11.5 } }],
        { x: x + 1.08, y, w: cw - 1.35, h: 1.0, fontSize: 13, valign: "middle" });
    });
  });
}
section("Results");
{ // 13. Validation results
  const s = content("Validation: two detectors are precise, three are screens", "Results",
    "I start with RQ2, whether the instrument can be trusted, because every other number depends on it. In total 2,475 entities were judged. Dependency Inversion is precise in both languages: 0.892 in Java and 1.000 in Python. Liskov restricted to refused bequest is also precise: 64 out of 64 in Java. Single Responsibility, Open/Closed and Interface Segregation have lower precision, so they work as screens: they point to code worth reading, and I correct every rate by the measured precision. As a second check, I compared the Java detectors with three published tools on 150 random repositories. My God Class rubric agrees with PMD at kappa 0.574 and with DesigniteJava at 0.531, more than the two tools agree with each other, 0.384. Open/Closed is the exception: agreement with Designite is only 0.122, so that detector rests on the judge.");
  { // native forest plot: values from thesis figure fig_validation_pr.tex (tables tab:validation, tab:py-validation)
    const px0 = X0 + 1.65, px1 = X0 + 8.45, X = (v) => px0 + (px1 - px0) * v;
    const gy0 = 1.75, gh = 0.8, dy = 0.33, yEnd = gy0 + 5 * gh - 0.25;
    [0, 0.25, 0.5, 0.75, 1].forEach((v) => {
      vline(s, X(v), gy0 - 0.3, yEnd - gy0 + 0.3, "E3E6EA", 0.75);
      T(s, String(v), { x: X(v) - 0.4, y: yEnd + 0.03, w: 0.8, h: 0.25, fontSize: 11, color: MUTED, align: "center" });
    });
    T(s, "agreement with the reading judge", { x: px0, y: yEnd + 0.27, w: px1 - px0, h: 0.28, fontSize: 12.5, color: SLATE, align: "center" });
    const rows = [["SRP", [[0.350, 0.828, 0.579, 1.0], [0.110, null]]], ["OCP", [[0.330, 0.742, 0.512, 1.0], [0.390, 0.364, 0.257, 0.523]]],
      ["LSP", [[0.420, 0.386, 0.210, 1.0], [0.510, 0.545, 0.315, 1.0]]], ["ISP", [[0.335, 0.464, 0.331, 0.680], [0.425, null]]], ["DIP", [[0.892, null], [1.000, null]]]];
    rows.forEach(([k, langs], i) => {
      const gy = gy0 + i * gh, col = PC[k];
      if (i) hline(s, X0, gy - 0.24, px1 - X0 + 0.1, "E3E6EA", 0.75);
      T(s, k, { x: X0, y: gy - 0.15, w: 0.8, h: 0.3, fontFace: HEAD, fontSize: 15, bold: true, color: col, valign: "middle" });
      langs.forEach(([p, r, lo, hi], j) => {
        const y = gy + j * dy - 0.08;
        T(s, j ? "Python" : "Java", { x: X0 + 0.75, y: y - 0.13, w: 0.8, h: 0.26, fontSize: 11, color: MUTED, align: "right", valign: "middle" });
        if (r === null) diamond(s, X(1.0), y, 0.19, col, "sysDot");
        else { hline(s, X(lo), y, X(hi) - X(lo), col, 1.5); vline(s, X(lo), y - 0.07, 0.14, col, 1.5); vline(s, X(hi), y - 0.07, 0.14, col, 1.5); diamond(s, X(r), y, 0.17, col); }
        dot(s, X(p), y, 0.17, col, WHITE, 0.75);
      });
    });
    // Java restrictions (hollow rings), labelled
    const ring = (k, v, i, txt) => { const y = gy0 + i * gh - 0.08; dot(s, X(v), y, 0.24, null, PC[k], 2); T(s, txt, { x: X(v) - 1.9, y: y - 0.36, w: 1.9, h: 0.22, fontSize: 10.5, bold: true, color: PC[k], align: "right" }); };
    ring("LSP", 1.0, 2, "refused bequest only");
    ring("ISP", 0.786, 3, "≥30 members, pooled");
    // legend
    const ly = yEnd + 0.72;
    dot(s, X0 + 0.15, ly, 0.17, NAVY, WHITE, 0.75); T(s, "precision", { x: X0 + 0.32, y: ly - 0.13, w: 1.0, h: 0.26, fontSize: 11.5, color: GREY, valign: "middle" });
    hline(s, X0 + 1.4, ly, 0.5, NAVY, 1.5); diamond(s, X0 + 1.65, ly, 0.17, NAVY);
    T(s, "weighted recall, 95% interval", { x: X0 + 2.0, y: ly - 0.13, w: 2.3, h: 0.26, fontSize: 11.5, color: GREY, valign: "middle" });
    dot(s, X0 + 4.5, ly, 0.22, null, NAVY, 2); T(s, "precision of a Java restriction", { x: X0 + 4.68, y: ly - 0.13, w: 2.6, h: 0.26, fontSize: 11.5, color: GREY, valign: "middle" });
    diamond(s, X0 + 0.15, ly + 0.32, 0.19, NAVY, "sysDot"); T(s, "recall 1.000 with no interval: none of the 100 unflagged entities was judged a violation", { x: X0 + 0.32, y: ly + 0.19, w: 8.0, h: 0.26, fontSize: 11.5, color: GREY, valign: "middle" });
  }
  const x = 9.6, w = 3.13;
  const cards = [[TINT, "Precise", [b("DIP: "), t("0.892 Java, 1.000 Python"), { text: "", options: { breakLine: true } }, b("LSP, refused bequest: "), t("1.000 (64/64) Java, 0.857 Python")]],
    [LIGHT, "Screens", [b("SRP, OCP, ISP: "), t("precision 0.110 to 0.425. Their flags locate code worth reading. Every rate in this talk is corrected by its detector's precision.")]],
    [LIGHT, "Published analysers (Java)", [t("God Class rubric: κ 0.574 with PMD, 0.531 with DesigniteJava, which agree at 0.384 with each other. OCP: κ 0.122.")]]];
  cards.forEach(([fill, h, runs], i) => {
    const y = 1.5 + i * 1.78;
    box(s, x, y, w, 1.63, fill);
    label(s, h, x + 0.2, y + 0.15, w - 0.4, i === 0 ? TEALD : GREY);
    T(s, runs, { x: x + 0.2, y: y + 0.47, w: w - 0.4, h: 1.1, fontSize: 12.5 });
  });
}
{ // A real refused bequest from the Java labelling sample (java_lsp_labeling_sample.csv, row 27; source in java_lsp_batches)
  const s = content("What the most precise signal catches: a refused bequest", "Results",
    "Here is what one of these flags looks like in real agent code. This comes from a Claude Code pull request to StarRocks, a database engine; the request was closed without review. The base class, IcebergTable, has a working getPartitionColumns method: it builds the partition columns from the Iceberg table specification. The subclass LightWeightIcebergTable overrides it, and its whole body is one line: throw UnsupportedOperationException. The detector flags this pattern, an override whose only statement refuses a method the base implements. The judge read both methods and labelled it a violation, with the reason shown here. The consequence is concrete: any code that holds an IcebergTable and receives this subclass gets an exception instead of a list. In Java, every refused-bequest flag the judge read was confirmed: 64 out of 64.");
  const lw = 7.35;
  codePanel(s, X0, 1.45, lw, 2.55, "BASE   IcebergTable.getPartitionColumns()", [
    ["@Override", "8FA3B8"], ["public List<Column> getPartitionColumns() {"], ["    if (partitionColumns == null) {"],
    ["        List<PartitionField> partitionFields ="], ["            this.getNativeTable().spec().fields();"], ["        ...", "8FA3B8"], ["    }"], ["    return partitionColumns;"], ["}"]], { fontSize: 12 });
  codePanel(s, X0, 4.15, lw, 1.85, "OVERRIDE   LightWeightIcebergTable.getPartitionColumns()", [
    ["@Override", "8FA3B8"], ["public List<Column> getPartitionColumns() {"], ["    throw new UnsupportedOperationException(", "F08A5D"],
    ["        \"LightWeightIcebergTable does not support getPartitionColumns\");", "F08A5D"], ["}"]], { fontSize: 12, headColor: "F08A5D" });
  T(s, "Claude Code pull request to StarRocks/starrocks #70342, closed without review. One of four refused overrides in this class.",
    { x: X0, y: 6.1, w: lw, h: 0.55, fontSize: 11.5, italic: true, color: GREY });
  const x = X0 + lw + 0.3, w = CW - lw - 0.3;
  const card = (y, h, head, body, fill = LIGHT, hc = TEALD) => {
    box(s, x, y, w, h, fill);
    label(s, head, x + 0.25, y + 0.17, w - 0.5, hc);
    T(s, body, { x: x + 0.25, y: y + 0.5, w: w - 0.5, h: h - 0.6, fontSize: 13.5 });
  };
  card(1.45, 1.25, "Detector: refused bequest", [t("The base method does real work; the override's only statement refuses it.")]);
  card(2.85, 1.6, "Judge: violation", [{ text: "“the base computes partition columns from the iceberg spec and LightWeightIcebergTable replaces it with throw new UnsupportedOperationException”", options: { italic: true } }]);
  card(4.6, 1.15, "Consequence", [t("A caller holding an IcebergTable gets an exception instead of a list.")]);
  box(s, x, 5.9, w, 0.85, NAVY);
  T(s, [{ text: "64 / 64 ", options: { fontFace: HEAD, fontSize: 22, bold: true, color: TEAL } }, { text: " Java refused-bequest flags confirmed, fitted and holdout", options: { fontSize: 12.5, color: "D5DCE4" } }],
    { x: x + 0.25, y: 5.9, w: w - 0.4, h: 0.85, valign: "middle" });
}
{ // 14. Rates
  const s = content("After correcting for precision, no principle exceeds 4.3%", "Results",
    "Now RQ1: how often do agents violate each principle? The flagged column is the raw rate; the corrected column multiplies it by the precision of the detector. After correction, no principle goes above 4.3 percent. Where the detector is imprecise, the correction is large: Python Single Responsibility goes from 11.6 to 1.3 percent. Where it is precise, the rate barely moves: Dependency Inversion goes from 4.6 to 4.1 percent in Java.");
  const P = (k) => ({ text: k, options: { bold: true, color: PC[k] } });
  const r = (x) => ({ text: x, options: { align: "right" } });
  const rb = (x) => ({ text: x, options: { align: "right", bold: true } });
  table(s, [[{ text: "Principle", options: { rowspan: 2 } }, { text: "Unit", options: { rowspan: 2 } }, { text: "Java", options: { colspan: 3, align: "center" } }, { text: "Python", options: { colspan: 3, align: "center" } }],
    [{ text: "flagged", options: { align: "right" } }, { text: "precision", options: { align: "right" } }, { text: "corrected", options: { align: "right" } }, { text: "flagged", options: { align: "right" } }, { text: "precision", options: { align: "right" } }, { text: "corrected", options: { align: "right" } }]], [
    [P("SRP"), "class touched", r("12.2%"), r("0.350"), rb("4.3%"), r("11.6%"), r("0.110"), rb("1.3%")],
    [P("OCP"), "pull request", r("6.7%"), r("0.330"), rb("2.2%"), r("6.4%"), r("0.390"), rb("2.5%")],
    [P("LSP"), "pull request", r("0.4%"), r("1.000 *"), rb("0.4%"), r("1.0%"), r("0.510"), rb("0.5%")],
    [P("ISP"), "pull request", r("6.5%"), r("0.335"), rb("2.2%"), r("0.6%"), r("0.425 †"), rb("0.3%")],
    [P("DIP"), "pull request", r("4.6%"), r("0.892 †"), rb("4.1%"), r("3.5%"), r("1.000"), rb("3.5%")],
  ], { y: 1.5, w: 8.6, colW: [1.0, 1.5, 0.9, 1.0, 1.15, 0.9, 1.0, 1.15], rowH: 0.62, fontSize: 16, hl: [4, 7], headFontSize: 13.5, headPad: [0.05, 0.08, 0.05, 0.08], pad: [0.05, 0.1, 0.05, 0.1] });
  T(s, "corrected = flagged × measured precision.   * Java Liskov ships as refused bequest only: precision 1.000 on 64 judged flags.   † Census, every flag judged: 195 Java DIP, 80 Python ISP.",
    { x: X0, y: 5.75, w: 8.6, h: 0.6, fontSize: 11.5, italic: true, color: GREY });
  stat(s, 9.55, 1.5, 3.18, 1.75, "≤ 4.3%", "highest corrected rate, any principle, either language", { size: 36 });
  T(s, [b("Imprecise detector, large correction: "), t("Python SRP 11.6% → 1.3%."), { text: "", options: { breakLine: true } }, { text: " ", options: { breakLine: true, fontSize: 6 } },
    b("Precise detector, the rate barely moves: "), t("DIP 4.6% → 4.1%.")], { x: 9.55, y: 3.45, w: 3.18, h: 1.5, fontSize: 14 });
  box(s, 9.55, 5.05, 3.18, 1.7, LIGHT);
  T(s, [{ text: "How to read it", options: { bold: true, color: TEALD, breakLine: true } }, t("flagged: what the detector raises"), { text: "", options: { breakLine: true } },
    t("precision: share confirmed by the judge"), { text: "", options: { breakLine: true } }, b("corrected: flagged × precision")], { x: 9.75, y: 5.12, w: 2.8, h: 1.56, fontSize: 12, valign: "middle" });
}
{ // 15. Change size
  const s = content("Change size explains most of the difference between agents", "Results",
    "Claude Code is flagged more often than the others, but it also writes much larger changes: 46.4 files per pull request on average in Java, against 18.5 for Copilot and 10.9 for Codex. The medians are much closer, 4, 4 and 2 files, so the mean is pulled up by a tail of very large changes. When I split by change size, the ordering only holds among the largest changes; among changes of three files or fewer, Copilot leads on Open/Closed and Codex on Dependency Inversion. So I fitted a joint model: the flag explained by agent, change size and time, with pull requests clustered by repository. Change size dominates every principle in both languages: each doubling of files multiplies the odds of a flag by about 1.9 in Java and 2.0 to 2.2 in Python.");
  s.addChart(pres.charts.BAR, [
    { name: "Java", labels: ["Claude Code", "Copilot", "Codex"], values: [46.4, 18.5, 10.9] },
    { name: "Python", labels: ["Claude Code", "Copilot", "Codex"], values: [16.5, 7.7, 9.6] }],
  { x: X0, y: 1.45, w: 6.7, h: 4.0, barDir: "col", barGapWidthPct: 60, chartColors: [NAVY, TEAL],
    showTitle: true, title: "Mean files per pull request", titleFontFace: BODY, titleFontSize: 15, titleColor: NAVY,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontFace: BODY, dataLabelFontSize: 13, dataLabelColor: NAVY, dataLabelFormatCode: "0.0",
    showLegend: true, legendPos: "b", legendFontFace: BODY, legendFontSize: 13, legendColor: GREY,
    catAxisLabelFontFace: BODY, catAxisLabelFontSize: 14, catAxisLabelColor: NAVY, catAxisLineShow: false,
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" } });
  box(s, X0, 5.5, 6.7, 0.6, LIGHT);
  T(s, [b("Medians: "), t("Java 4, 4 and 2 files; Python 4, 2 and 3. A tail of very large changes pulls Claude Code's mean up.")],
    { x: X0 + 0.2, y: 5.5, w: 6.3, h: 0.6, fontSize: 12.5, valign: "middle" });
  T(s, "Among changes of three files or fewer, Copilot leads on Open/Closed and Codex on Dependency Inversion: the agent ordering holds only among the largest changes.",
    { x: X0, y: 6.2, w: 6.7, h: 0.6, fontSize: 12.5, color: GREY });
  stat(s, 7.75, 1.5, 4.98, 1.5, "× 1.88 to 1.95", "odds of a flag for each doubling of files touched, Java", { size: 34 });
  stat(s, 7.75, 3.15, 4.98, 1.5, "× 2.01 to 2.18", "odds of a flag for each doubling of files touched, Python", { size: 34 });
  box(s, 7.75, 4.8, 4.98, 1.95, LIGHT);
  T(s, [{ text: "Joint model (GEE)", options: { bold: true, color: TEALD, breakLine: true } }, t("Flag explained by agent, change size and time; pull requests clustered by repository."), { text: "", options: { breakLine: true } },
    b("Size dominates every principle in both languages.")], { x: 8.0, y: 4.85, w: 4.48, h: 1.85, fontSize: 14, valign: "middle", paraSpaceAfter: 4 });
}
{ // 16. Claude OCP
  const s = content("One agent difference replicates: Claude Code on Open/Closed", "Results",
    "With change size in the model, only one agent difference replicates in both languages: Claude Code on Open/Closed, with an odds ratio of 2.22 in Java and 2.09 in Python, against Copilot. Six agent coefficients are tested in Java and ten in Python. Java alone would not pass a Bonferroni correction; Python does, so the claim rests on the replication. Python's import-cycle effect does not pass and I report it as unconfirmed. Time has no effect.");
  const card = (x, lang, or, ci, p) => {
    box(s, x, 1.5, 5.9, 2.7, NAVY);
    label(s, lang, x + 0.35, 1.75, 5.2, TEAL);
    T(s, or, { x: x + 0.35, y: 2.05, w: 2.6, h: 1.2, fontFace: HEAD, fontSize: 60, bold: true, color: WHITE, valign: "middle" });
    T(s, [t("odds ratio against Copilot"), { text: "", options: { breakLine: true } }, t("95% interval " + ci), { text: "", options: { breakLine: true } }, t("p = " + p)],
      { x: x + 3.0, y: 2.15, w: 2.7, h: 1.1, fontSize: 14, color: "D5DCE4", valign: "middle" });
    T(s, "Claude Code, Open/Closed", { x: x + 0.35, y: 3.5, w: 5.2, h: 0.4, fontSize: 14, bold: true, color: TEAL });
  };
  card(X0, "Java", "2.22", "1.21–4.07", "0.010");
  card(X0 + 6.23, "Python", "2.09", "1.44–3.04", "0.0001");
  const notes = [["Replication carries the claim.", " Six agent coefficients are tested in Java and ten in Python. Java alone would not pass a Bonferroni correction; Python does."],
    ["Unconfirmed.", " Python's import-cycle effect (1.88, p = 0.0096) does not pass the correction."],
    ["Time is inert.", " Odds ≈ 1 per month. Model: GEE, exchangeable within repository, cluster-robust errors; Copilot is the reference."]];
  notes.forEach(([h, d], i) => {
    const y = 4.5 + i * 0.75;
    s.addShape(pres.shapes.OVAL, { x: X0, y: y + 0.1, w: 0.2, h: 0.2, fill: { color: TEAL }, line: { color: TEAL } });
    T(s, [b(h), t(d)], { x: X0 + 0.4, y, w: CW - 0.4, h: 0.7, fontSize: 14.5 });
  });
}
{ // 17. Merged vs unmerged
  const s = content("Merged Python code is cleaner; merged Java code is not", "Results",
    "Does the merge decision filter on design? I compared merged and unmerged code reconstructed the same way. In Java, merged code is indistinguishable from code closed without review. In Python, merged code is cleaner. But only 171 Java and 196 Python unmerged pull requests were ever reviewed, so neither result tells us what reviewers select on.");
  const r = (x) => ({ text: x, options: { align: "right" } });
  const cw = (CW - 0.4) / 2;
  [["Java, same recovery method", [["merged", "1,521", "8.3%", "4.6%"], ["unreviewed", "1,006", "7.5%", "5.6%"], ["reviewed, closed", "135", "12.6%", "12.6%"]],
    [b("Merged code is indistinguishable "), t("from code closed without review.")]],
  ["Python, same recovery method", [["merged", "1,734", "4.9%", "3.1%"], ["unreviewed", "1,300", "9.1%", "4.5%"], ["reviewed, closed", "163", "7.4%", "8.6%"]],
    [b("Merged code is cleaner: "), t("unmerged odds 1.57 (OCP) and 2.43 (LSP) after size and agent.")]]].forEach(([h, rows, msg], i) => {
    const x = X0 + i * (cw + 0.4);
    label(s, h, x, 1.5, cw);
    table(s, [["Stratum", { text: "n", options: { align: "right" } }, { text: "OCP", options: { align: "right" } }, { text: "DIP", options: { align: "right" } }]],
      rows.map((rw) => [rw[0], r(rw[1]), r(rw[2]), r(rw[3])]), { x, y: 1.85, w: cw, colW: [2.3, 1.2, 1.2, 1.17], rowH: 0.5, fontSize: 15 });
    box(s, x, 4.05, cw, 1.05, LIGHT);
    T(s, msg, { x: x + 0.25, y: 4.05, w: cw - 0.5, h: 1.05, fontSize: 15, valign: "middle" });
  });
  box(s, X0, 5.45, CW, 1.0, TINT);
  T(s, [t("Only 171 of 1,177 unmerged Java requests and 196 of 1,496 Python ones were ever reviewed, so "), b("neither result shows what reviewers select on.")],
    { x: X0 + 0.3, y: 5.45, w: CW - 0.6, h: 1.0, fontSize: 15, valign: "middle" });
}
{ // 18. Present vs introduced
  const s = content("Most violations were there before the change", "Results",
    "This is one of the main results. Most problems in the touched code were already there before the agent. For refused bequest in Java, 183 violations are present, but only 16 pull requests introduce one. In Python, 176 against 5. After correcting for precision, only 0.4 to 4.1 percent of Java pull requests, and 0.3 to 3.5 percent of Python ones, introduce a violation of a given principle.");
  { // native log-scale dumbbell: values from thesis figure fig_present_introduced.tex
    const px0 = X0 + 1.65, px1 = X0 + 8.2, X = (v) => px0 + (px1 - px0) * Math.log10(v) / 4;
    const gy0 = 1.75, gh = 0.8, dy = 0.33, yEnd = gy0 + 5 * gh - 0.25;
    [[1, "1"], [10, "10"], [100, "100"], [1000, "1,000"], [10000, "10,000"]].forEach(([v, l]) => {
      vline(s, X(v), gy0 - 0.3, yEnd - gy0 + 0.3, "E3E6EA", 0.75);
      T(s, l, { x: X(v) - 0.5, y: yEnd + 0.03, w: 1.0, h: 0.25, fontSize: 11, color: MUTED, align: "center" });
    });
    T(s, "count (log scale)", { x: px0, y: yEnd + 0.27, w: px1 - px0, h: 0.28, fontSize: 12.5, color: SLATE, align: "center" });
    const PRES = "8E98A3";
    const rows = [["SRP", [[7501, null, "7,501"], [8208, 449, "8,208"]]], ["OCP", [[2343, 286, "2,343"], [2580, 315, "2,580"]]],
      ["LSP", [[183, 16, "183 refused-bequest pairs"], [176, 5, "176 refused-bequest pairs"]]], ["ISP", [[816, 276, "816"], [80, 32, "80"]]],
      ["DIP", [[195, 195, "195, present = introduced"], [173, 173, "173"]]]];
    rows.forEach(([k, langs], i) => {
      const gy = gy0 + i * gh, col = PC[k];
      if (i) hline(s, X0, gy - 0.24, px1 - X0 + 0.1, "E3E6EA", 0.75);
      T(s, k, { x: X0, y: gy - 0.15, w: 0.8, h: 0.3, fontFace: HEAD, fontSize: 15, bold: true, color: col, valign: "middle" });
      langs.forEach(([p, n, lab], j) => {
        const y = gy + j * dy - 0.08;
        T(s, j ? "Python" : "Java", { x: X0 + 0.75, y: y - 0.13, w: 0.8, h: 0.26, fontSize: 11, color: MUTED, align: "right", valign: "middle" });
        if (n !== null && n !== p) {
          s.addShape(pres.shapes.LINE, { x: X(n), y, w: X(p) - X(n), h: 0, line: { color: col, width: 3.5, transparency: 60 } });
          T(s, String(n), { x: X(n) - 0.75, y: y - 0.13, w: 0.62, h: 0.26, fontSize: 11, bold: true, color: col, align: "right", valign: "middle" });
        }
        if (n === null) T(s, "no introduced count", { x: X(p) - 2.0, y: y - 0.13, w: 1.85, h: 0.26, fontSize: 10.5, italic: true, color: MUTED, align: "right", valign: "middle" });
        if (n === p) { dot(s, X(p), y, 0.21, col, PRES, 2); }
        else { dot(s, X(p), y, 0.18, PRES, WHITE, 0.75); if (n !== null) dot(s, X(n), y, 0.18, col, WHITE, 0.75); }
        T(s, lab, { x: X(p) + 0.15, y: y - 0.13, w: 2.6, h: 0.26, fontSize: 11, color: n === p ? col : GREY, valign: "middle" });
      });
    });
    const ly = yEnd + 0.72;
    dot(s, X0 + 0.15, ly, 0.18, PRES, WHITE, 0.75); T(s, "flagged entities present in the touched code", { x: X0 + 0.32, y: ly - 0.13, w: 3.6, h: 0.26, fontSize: 11.5, color: GREY, valign: "middle" });
    dot(s, X0 + 4.2, ly, 0.18, NAVY, WHITE, 0.75); T(s, "pull requests that introduced one", { x: X0 + 4.37, y: ly - 0.13, w: 3.0, h: 0.26, fontSize: 11.5, color: GREY, valign: "middle" });
  }
  stat(s, 9.55, 1.5, 3.18, 1.7, "183 vs 16", "refused bequest present vs introducing pull requests, Java", { size: 32 });
  stat(s, 9.55, 3.35, 3.18, 1.7, "176 vs 5", "refused bequest present vs introducing pull requests, Python", { size: 32 });
  T(s, [t("After correcting for precision, "), b("0.4% to 4.1%"), t(" of Java and "), b("0.3% to 3.5%"), t(" of Python pull requests introduce a violation of a given principle.")],
    { x: 9.55, y: 5.25, w: 3.18, h: 1.5, fontSize: 13.5 });
}
{ // 19. Authored vs edited
  const s = content("Agent-written classes are flagged less than the code they edit", "Results",
    "And classes the agents wrote themselves are flagged less often than the existing classes they edit: 7.7 against 13.5 percent in Java, 8.9 against 12.1 in Python. New classes are also smaller and younger, so this describes the corpus; it does not rank agents against people.");
  { // native two-panel dumbbell: values from thesis figure fig_srp_agents.tex (macro over repositories)
    const AUTH = PC.SRP, EDIT = "8E98A3";
    const agents = ["Claude Code", "GitHub Copilot", "OpenAI Codex", "all agents"];
    const data = { Java: [[8.4, 22.2], [3.5, 22.0], [7.4, 18.7], [5.6, 20.9]], Python: [[11.0, 23.1], [10.3, 25.1], [8.1, 23.1], [9.7, 23.6]] };
    const labW = 2.1, pw = (CW - labW - 0.6) / 2, rowY = [2.2, 2.85, 3.5, 4.4], yTop = 1.85, yBot = 4.8;
    agents.forEach((a, i) => T(s, a, { x: X0, y: rowY[i] - 0.17, w: labW - 0.2, h: 0.34, fontSize: 15, bold: i === 3, color: NAVY, align: "right", valign: "middle" }));
    hline(s, X0, 3.95, CW, "E3E6EA", 0.75);
    ["Java", "Python"].forEach((lang, pi) => {
      const x0 = X0 + labW + pi * (pw + 0.6), X = (v) => x0 + 0.2 + (pw - 0.4) * v / 30;
      T(s, lang, { x: x0, y: 1.45, w: pw, h: 0.35, fontFace: HEAD, fontSize: 16, bold: true, color: NAVY, align: "center" });
      [0, 10, 20, 30].forEach((v) => { vline(s, X(v), yTop, yBot - yTop, "E3E6EA", 0.75); T(s, v + "%", { x: X(v) - 0.4, y: yBot + 0.03, w: 0.8, h: 0.25, fontSize: 11, color: MUTED, align: "center" }); });
      data[lang].forEach(([au, ed], i) => {
        const y = rowY[i];
        s.addShape(pres.shapes.LINE, { x: X(au), y, w: X(ed) - X(au), h: 0, line: { color: "C9CED4", width: 3.5 } });
        dot(s, X(au), y, 0.24, AUTH, WHITE, 1); dot(s, X(ed), y, 0.24, EDIT, WHITE, 1);
        T(s, au.toFixed(1), { x: X(au) - 0.75, y: y - 0.14, w: 0.6, h: 0.28, fontSize: 12.5, bold: true, color: AUTH, align: "right", valign: "middle" });
        T(s, ed.toFixed(1), { x: X(ed) + 0.16, y: y - 0.14, w: 0.6, h: 0.28, fontSize: 12.5, color: GREY, valign: "middle" });
      });
    });
    T(s, "share of classes flagged, averaged over repositories", { x: X0 + labW, y: yBot + 0.3, w: CW - labW, h: 0.28, fontSize: 12.5, color: SLATE, align: "center" });
    const ly = yBot + 0.78, lx = X0 + labW + 1.6;
    dot(s, lx, ly, 0.22, AUTH, WHITE, 1); T(s, "classes the agent authored", { x: lx + 0.2, y: ly - 0.14, w: 2.6, h: 0.28, fontSize: 12.5, color: GREY, valign: "middle" });
    dot(s, lx + 3.4, ly, 0.22, EDIT, WHITE, 1); T(s, "existing classes the agent edited", { x: lx + 3.6, y: ly - 0.14, w: 3.0, h: 0.28, fontSize: 12.5, color: GREY, valign: "middle" });
  }
  box(s, X0, 6.05, CW, 0.75, TINT);
  T(s, [b("Pooled: 7.7% against 13.5% in Java, 8.9% against 12.1% in Python. "), t("New classes are also smaller and younger, so this describes the corpus; it does not rank agents against people.")],
    { x: X0 + 0.3, y: 6.05, w: CW - 0.6, h: 0.75, fontSize: 14, valign: "middle" });
}

section("Conclusion");
{ // 20. Answers
  const s = content("Answers to the two research questions", "Conclusion",
    "Answers to the two questions. RQ1: agents do violate SOLID, but rarely, and most problems were already there. Change size matters more than which agent wrote the code, with one replicated exception, Claude Code on Open/Closed. Merged Java code looks like unreviewed code, while merged Python code is cleaner. RQ2: partly, and it depends on the principle. Dependency Inversion and refused bequest are measured with high precision. Single Responsibility, Open/Closed and Interface Segregation are screens. The Single Responsibility rubric agrees with published tools more than they agree with each other, and no tool corroborates Open/Closed.");
  const cw = (CW - 0.3) / 2;
  [["RQ1", "Agents do violate SOLID, rarely, and most problems were already there", [
    [b("Low introduction rate. "), t("0.4% to 4.1% of Java and 0.3% to 3.5% of Python pull requests introduce a violation of a given principle.")],
    [b("Present far exceeds introduced. "), t("183 refused-bequest relations against 16 introducing pull requests in Java; 176 against 5 in Python.")],
    [b("Size beats agent. "), t("Odds ×1.88–1.95 (Java) and ×2.01–2.18 (Python) per doubling of files. One agent gap replicates: Claude Code on Open/Closed.")],
    [b("Outcomes. "), t("Merged Java code looks like unreviewed code; merged Python code is cleaner.")]]],
  ["RQ2", "Partly, and the answer differs by principle", [
    [b("Two principles have high precision. "), t("Dependency Inversion 0.892 Java, 1.000 Python. Liskov as refused bequest: 1.000 on 64 Java flags, 0.857 in Python.")],
    [b("Three are screens. "), t("SRP, OCP and ISP have precision 0.110 to 0.425: their flags locate code worth reading.")],
    [b("Published analysers. "), t("The SRP rubric agrees with PMD (κ 0.574) and DesigniteJava (0.531) more than they agree with each other (0.384); no tool corroborates OCP (0.122).")]]]]
    .forEach(([k, h, items], i) => {
      const x = X0 + i * (cw + 0.3);
      box(s, x, 1.5, cw, 5.25, LIGHT);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.3, y: 1.75, w: 0.95, h: 0.48, fill: { color: NAVY }, line: { color: NAVY }, rectRadius: 0.05 });
      T(s, k, { x: x + 0.3, y: 1.75, w: 0.95, h: 0.48, fontFace: HEAD, fontSize: 16, bold: true, color: TEAL, align: "center", valign: "middle" });
      T(s, h, { x: x + 1.45, y: 1.7, w: cw - 1.7, h: 0.6, fontSize: 16, bold: true, valign: "middle" });
      T(s, bullets(items, { space: 12 }), { x: x + 0.3, y: 2.6, w: cw - 0.6, h: 4.0, fontSize: 15.5 });
    });
}
{ // 21. Conclusion
  const s = content("Conclusion and next steps", "Conclusion",
    "To conclude: most design problems in the code these agents touch were there before them, and how much an agent changes matters more than which agent it is. Both results hold in Java and in Python. My contributions: a validated SOLID instrument over real agent pull requests for all five principles, a corpus with merged, rejected and open work, a map of which principles a rule really measures and which it only screens, and evidence in two languages with the same agents. For practice: add a refused bequest check to code review, and treat Single Responsibility and Open/Closed flags as prompts for discussion, not as blockers. Next steps include an Open/Closed detector that recognises sets fixed by specifications, a framework-aware responsibility screen for Python, more reviewed rejections, and following repositories over time.");
  box(s, X0, 1.5, CW, 1.35, NAVY);
  T(s, [{ text: "Most design problems in the code these agents touch were there before them, and how much an agent changes matters more than which agent it is. ", options: { bold: true, color: WHITE } },
    { text: "Both results hold in Java and in Python.", options: { color: TEAL } }], { x: X0 + 0.35, y: 1.5, w: CW - 0.7, h: 1.35, fontSize: 17, valign: "middle" });
  const cw = (CW - 0.3) / 2;
  const cols = [["Contributions", ["A validated SOLID instrument over real agent pull requests, all five principles",
    "A corpus with merged, rejected and open requests", "A map of which principles a rule measures and which it only screens",
    "Evidence in two languages, with the same agents, on where design risk sits"]],
  ["Next steps", ["Recognise specification-fixed sets for Open/Closed, and a churn signal for what is not closed",
    "A framework-aware responsibility screen for Python", "A corpus with many reviewed rejections", "Repository history as the unit of analysis"]]];
  box(s, X0, 6.15, CW, 0.65, TINT);
  T(s, [b("For a code-review check: "), t("add refused bequest (64/64 in Java, 6/7 in Python), and treat SRP and OCP flags as prompts for discussion, not as blockers.")],
    { x: X0 + 0.3, y: 6.15, w: CW - 0.6, h: 0.65, fontSize: 14, valign: "middle" });
  cols.forEach(([h, items], i) => {
    const x = X0 + i * (cw + 0.3);
    label(s, h, x, 3.1, cw);
    items.forEach((it, j) => {
      const y = 3.45 + j * 0.66;
      num(s, j + 1, x, y + 0.1, 0.36, i === 0 ? NAVY : TEALD);
      T(s, it, { x: x + 0.55, y, w: cw - 0.6, h: 0.6, fontSize: 14, valign: "middle" });
    });
  });
}
{ // Thank you
  slideCount++;
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: currentSection });
  s.background = { path: IMG("bg_code_full.png") };
  // author's layout (2026-11-24): no tiles, no "Questions are welcome", no footer line, link at the bottom
  T(s, "Dziękuję", { x: X0, y: 2.75, w: CW, h: 1.3, fontFace: HEAD, fontSize: 60, bold: true, color: WHITE, align: "center", valign: "middle" });
  T(s, "Thank you", { x: X0, y: 3.9, w: CW, h: 0.7, fontFace: HEAD, fontSize: 28, color: TEAL, align: "center", valign: "middle" });
  T(s, "https://kiraieee.github.io/", { x: 0.43, y: 6.73, w: CW, h: 0.4, fontSize: 16, color: "AEB7C2", align: "center", valign: "middle",
    hyperlink: { url: "https://kiraieee.github.io/" } });
  s.addNotes("Thank you for your attention. I am happy to take your questions.");
  SCRIPT.push([slideCount, "Thank you", "Thank you for your attention. I am happy to take your questions."]);
}
const MAIN_COUNT = slideCount;

// =====================================================================
// BACKUP
// =====================================================================
section("Backup");
let INDEX_NO = MAIN_COUNT + 1;

function backupFooter(s) {
  T(s, [{ text: "Backup", options: { bold: true, color: TEALD } }, { text: "   /   ", options: { color: "C9CED4" } },
    { text: "back to the backup index", options: { color: GREY, hyperlink: { slide: INDEX_NO } } }],
  { x: X0, y: 6.98, w: 7, h: 0.3, fontSize: 10, valign: "middle" });
}
function caption(s, text, y = 6.2, h = 0.6) { box(s, X0, y, CW, h, TINT); T(s, text, { x: X0 + 0.3, y, w: CW - 0.6, h, fontSize: 13, valign: "middle" }); }
function listRows(s, items, o = {}) { // items: [head, body, src]
  const y0 = o.y || 1.5, gap = o.gap || 0.08, n = items.length, h = o.h || ((o.bottom || 6.8) - y0 - gap * (n - 1)) / n;
  items.forEach(([head, body, src], i) => {
    const y = y0 + i * (h + gap);
    box(s, X0, y, CW, h, LIGHT);
    num(s, i + 1, X0 + 0.2, y + (h - 0.38) / 2, 0.38);
    const runs = [];
    if (head) runs.push({ text: head + " ", options: { bold: true } });
    runs.push({ text: body });
    if (src) runs.push({ text: "", options: { breakLine: true } }, { text: src, options: { italic: true, color: MUTED, fontSize: 10.5 } });
    T(s, runs, { x: X0 + 0.8, y, w: CW - 1.0, h, fontSize: o.fontSize || 13, valign: "middle" });
  });
}
const r_ = (x) => ({ text: x, options: { align: "right" } });
const grp = (x) => ({ text: x, options: { group: true } });

// --- Context
B("Context", "The coding agents in the AIDev dataset", (s) => {
  table(s, [["Agent", "Company", "How it works, or why it was left out", "In this study"]], [
    ["Claude Code", "Anthropic", "Works from the terminal: reads the repository, edits files, runs commands and opens pull requests.", { text: "studied", options: { bold: true, color: TEALD } }],
    ["GitHub Copilot coding agent", "GitHub", "Assigned a GitHub issue, it works in the cloud and returns a draft pull request.", { text: "studied", options: { bold: true, color: TEALD } }],
    ["OpenAI Codex", "OpenAI", "Cloud agent: runs each task in its own sandbox and proposes a pull request.", { text: "studied", options: { bold: true, color: TEALD } }],
    ["Cursor", "Anysphere", "94 eligible Java pull requests, 72.3% of them from three repositories.", "left out"],
    ["Devin", "Cognition", "Only 6 eligible Java pull requests.", "left out"],
    ["Google Jules", "Google", "New in this release, so its attribution has no earlier release to be checked against.", "left out"],
  ], { colW: [3.0, 1.6, 5.93, 1.6], rowH: 0.62, fontSize: 14 });
  caption(s, "All six take a task and return a finished pull request. AIDev records 7.69 million of these pull requests on public GitHub; the three agents with enough Java and Python are compared.", 6.0, 0.75);
});
B("Context", "Three limits in the literature, and how this thesis addresses them", threeLimits);
B("Context", "Can we trust the code agents write? Five questions", (s) => {
  listRows(s, [["Does it work?", "Benchmarks such as HumanEval and SWE-bench check that the tests pass.", "Answered by existing benchmarks"],
    ["Would a maintainer accept it?", "About half of the SWE-bench Verified patches that pass the tests would not be merged.", "Whitfill et al., METR, 2026"],
    ["Is it well designed?", "Does the code follow the SOLID principles that keep software easy to change?", "Open: answered in this thesis, RQ1"],
    ["Do the agents differ, or does the size of the change explain the difference?", "", "Open: answered in this thesis, RQ1"],
    ["Can design quality be measured automatically, and how far can the detectors be trusted?", "", "Open: answered in this thesis, RQ2"]], { fontSize: 14 });
});
B("Context", "State of the art: what agents do to code", (s) => {
  listRows(s, [["", "Passing the tests is not the same as being accepted: about half of passing SWE-bench Verified patches would not be merged, 24 points below the automated score.", "Whitfill et al., METR, 2026"],
    ["", "Functional correctness hides structural debt: Cursor projects of 16,965 lines reach 91% correctness, yet carry 1,305 CodeScene and 3,193 SonarQube design issues.", "Kashif et al., 2026"],
    ["", "Structure decays over long horizons: erosion grows in 77% of trajectories, and agent code is 2.3× more verbose than human open-source Python.", "SlopCodeBench, Orlanski et al., 2026"],
    ["", "AI defects have a shape: broken abstractions, duplication, over-engineering, and a Volume-Quality Inverse Law: more code generated, more structure decayed.", "Zhu, Yuecai et al., 2026"],
    ["", "Agents are poor at repairing structure: 4.3% success on dependency control, 15.2% on responsibility decomposition, over 21 C++ probes.", "Zhu, Haichao et al., NITR, 2026"]]);
});
B("Context", "State of the art: measurement and attribution", (s) => {
  listRows(s, [["", "A language model can detect SOLID violations. SRP is easiest, DIP hardest, and accuracy falls as complexity rises. This is the technique our judge uses.", "Pehlivan et al., 2025"],
    ["", "Differences between agents largely vanish once normalised for churn, and a merge does not guarantee structural quality.", "Cynthia et al., 2026"],
    ["", "After a merge, humans do almost all the maintenance on agent-written files, so maintainability is a human cost.", "Sawada et al., 2026"],
    ["", "The harness around the model, its tools and context management, affects quality independently of the LLM.", "Ben Sghaier et al., 2026"],
    ["", "“Vibe architecting”: agents make implicit architectural choices from prompt nuance, giving 141 to 827 lines for one and the same task.", "Konrad et al., 2026"]]);
});
B("Context", "Related work: what was done, found, and where it stops", (s) => {
  table(s, [["Study", "What it did", "What it found", "Where it stops"]], [
    [b("Pehlivan et al., 2025").text, "4 language models detect SOLID violations in 240 examples", "SRP easiest to detect, DIP hardest; accuracy falls with complexity", "Detection on examples, not measurement of agent contributions"],
    ["Kashif et al., 2026", "Design issues in projects generated by Cursor", "91% functional correctness, yet 1,305 CodeScene and 3,193 SonarQube issues", "One tool; no comparison between agents"],
    ["Konrad et al., 2026", "Implicit architectural choices of several agents", "“Vibe architecting”: one task gave 141 to 827 lines", "Qualitative; no measurement over a corpus"],
    ["Whitfill et al. (METR), 2026", "Maintainer merge decisions on SWE-bench Verified", "About half of passing patches would not be merged", "A merge verdict only, no design measure"],
    ["Zhu, Haichao et al. (NITR), 2026", "Maintainability tasks with a structural oracle, 21 C++ probes", "4.3% success on dependency control, 15.2% on responsibility decomposition", "Benchmark tasks in one language, not real contributions"],
    ["Orlanski et al. (SlopCodeBench), 2026", "15 agents, erosion across successive checkpoints", "Erosion rises in 77% of trajectories", "Iterative benchmark tasks; not SOLID-specific"],
    ["Cynthia et al., 2026", "SonarQube issues in merged agent bug-fix pull requests (AIDev)", "Agent differences vanish after churn normalisation", "Merged pull requests only; bug fixes only"],
  ].map((r) => [{ text: r[0], options: { bold: true } }, r[1], r[2], r[3]]), { colW: [2.6, 3.1, 3.4, 3.03], rowH: 0.6, fontSize: 11.5 });
  caption(s, "None of them measures SOLID adherence across several agents on real contributions, and none checks how far its detector can be trusted.", 6.3, 0.5);
});
B("Context", "Study design: how each question is answered", (s) => {
  table(s, [["Question", "Construct", "Evidence"]], [
    [{ text: "RQ1", options: { bold: true } }, "SOLID adherence per principle, per agent and outcome", "Rates pooled and per repository; joint regression model (GEE); violations present compared with introduced; 4,245 Java and 4,946 Python pull requests"],
    [{ text: "RQ2", options: { bold: true } }, "Detector fidelity", "Precision and weighted recall on 1,495 labelled Java and 980 labelled Python entities, with a Java holdout; agreement of the Java detectors with three external analysers"],
  ], { colW: [1.3, 3.6, 7.23], rowH: [0.42, 0.75, 0.75], fontSize: 13 });
  label(s, "Four design decisions frame the study", X0, 3.6, CW, GREY);
  const d = [["Real pull requests", "Not newly generated repositories: less control over the tasks, but realistic work, and each pull request belongs to one agent."],
    ["All three outcomes", "Merged, rejected and open, balanced on agent and outcome, so we can see what review filters out."],
    ["Two languages", "Java: classes compulsory, nominal subtyping. Python: classes optional, no compiler check. A result is general only if both show it."],
    ["Deterministic detectors", "Every rate is computed by a program. A language model only reads source and labels a validation sample."]];
  const cw = (CW - 0.45) / 4;
  d.forEach(([h, x_], i) => {
    const x = X0 + i * (cw + 0.15);
    box(s, x, 3.95, cw, 2.0, LIGHT);
    T(s, [{ text: h, options: { bold: true, breakLine: true, fontSize: 14 } }, { text: x_, options: { color: GREY } }], { x: x + 0.2, y: 4.05, w: cw - 0.4, h: 1.85, fontSize: 12 });
  });
  caption(s, "Observational study: no treatment was assigned, so the results are comparisons and associations, not causal claims.", 6.15, 0.6);
});
// --- Method
B("Method", "Tools: everything runs from source, on one laptop", (s) => {
  table(s, [["Step", "Tool", "Role"]], [
    ["Dataset", "AIDev-7.6M (Li et al., 2025)", "agent pull requests with repository and commit metadata"],
    ["Source trees", "git, GitHub REST and GraphQL API", "the code before and after each pull request"],
    ["Java facts", "JavaParser and SymbolSolver 3.25.10", "parse trees with resolved types, no build needed"],
    ["Python facts", "Python ast (standard library)", "parse trees, imports resolved by module path"],
    ["Detectors", "own code: LCOM4, TF-IDF, Tarjan's algorithm", "one deterministic detector per principle"],
    ["Validation", "LLM judge, Claude family", "reads each sampled entity, writes a label and a reason"],
    ["Cross-check", "CK 0.7.0, PMD 7.7.0, DesigniteJava 1.1.2", "published analysers on the same Java trees"],
    ["Statistics", "statsmodels 0.15.0 (GEE)", "joint model, pull requests clustered by repository"],
  ].map((r) => [{ text: r[0], options: { bold: true } }, r[1], r[2]]), { colW: [2.0, 4.6, 5.53], rowH: 0.52, fontSize: 14 });
  T(s, "Machine: AMD Ryzen 5 5600H, 16 GB RAM, no GPU, no cloud. Python 3.11.9, OpenJDK 17. No reported number depends on a network service.", { x: X0, y: 6.35, w: CW, h: 0.4, fontSize: 12, italic: true, color: GREY });
});
B("Method", "Attrition and how the two trees were recovered", (s) => {
  table(s, [["Status", { text: "Java", options: { align: "right" } }, { text: "Python", options: { align: "right" } }]], [
    ["analysable", "4,245", "4,946"], ["no production file touched", "2,540", "1,816"], ["no module resolved", "n/a", "232"], ["tree too large", "150", "14"],
    ["history gone", "18", "2"], ["no distinct before tree", "3", "40"], ["curated", "6,956", "7,050"],
  ].map((r, i) => [{ text: r[0], options: { bold: i === 0 || i === 6 } }, { text: r[1], options: { align: "right", bold: i === 0 || i === 6 } }, { text: r[2], options: { align: "right", bold: i === 0 || i === 6 } }]),
  { w: 5.6, colW: [3.2, 1.2, 1.2], rowH: 0.5, fontSize: 14 });
  label(s, "Recovery method by outcome (Java)", 6.7, 1.5, 6, GREY);
  table(s, [["", r_("1").text, "2", "3", "4"].map((c, i) => ({ text: c, options: { align: i ? "right" : "left" } }))], [
    ["merged", "1,052", "425", "665", "431"], ["open", "5", "209", "250", "31"], ["rejected", "0", "646", "482", "49"],
  ].map((r) => [r[0], r_(r[1]), r_(r[2]), r_(r[3]), r_(r[4])]), { x: 6.7, y: 1.85, w: 6.03, colW: [1.83, 1.05, 1.05, 1.05, 1.05], rowH: 0.5, fontSize: 14 });
  box(s, 6.7, 4.0, 6.03, 1.2, LIGHT);
  T(s, [b("Method 1 is the merge commit, "), t("available to merged requests only. That is why every merged-versus-unmerged comparison is made within the same method.")], { x: 6.9, y: 4.0, w: 5.63, h: 1.2, fontSize: 13, valign: "middle" });
  caption(s, "7.0% of Python requests lost their source entirely: the branch was deleted.", 6.1, 0.6);
});
B("Method", "Algorithms: from the dataset to the facts", (s) => {
  table(s, [["Phase", "Algorithm", "Why it is needed"]], [
    ["Curation", "seeded stratified draw, balanced on agent and outcome, repository-stratified in Python", "one agent would dominate any raw aggregate"],
    ["Tree recovery", "four fallbacks, git archive, cache keyed by content hash", "branches are deleted, especially for closed requests"],
    ["Java facts", "JavaParser with symbol solving, source roots inferred from package lines", "without resolution two classes named Node merge into one"],
    ["Python facts", "standard library ast, imports resolved by module path", "no compiler and no type information is available"],
  ].map((r) => [{ text: r[0], options: { bold: true } }, r[1], r[2]]), { colW: [2.2, 5.4, 4.53], rowH: 0.85, fontSize: 14 });
});
B("Method", "Algorithms: detectors and statistics", (s) => {
  table(s, [["Phase", "Algorithm", "Why it is needed"]], [
    ["SRP", "union-find for LCOM4, TF-IDF cosine for C3", "size alone cannot separate large from incoherent"],
    ["OCP", "dispatch chains grouped by subject, enum resolution", "a switch over a fixed set is not a violation"],
    ["LSP", "nearest ancestor with a real body, over the resolved hierarchy", "an abstract base has no behaviour to refuse"],
    ["ISP", "contract to implementer index over the hierarchy", "inherited members are part of the contract"],
    ["DIP", "Tarjan strongly connected components", "a cycle is a property of the whole graph"],
    ["Sampling", "seeded stratified draw after entity deduplication", "classes touched by many requests would dominate"],
    ["Scoring", "Wilson intervals, stratum-weighted recall", "the sample is half flagged, the corpus is not"],
    ["Model", "GEE, exchangeable within repository, cluster-robust errors", "requests from one repository are not independent"],
  ].map((r) => [{ text: r[0], options: { bold: true, color: PC[r[0]] || NAVY } }, r[1], r[2]]), { colW: [1.7, 5.6, 4.83], rowH: 0.56, fontSize: 14 });
});
B("Method", "The delta in the data", (s) => {
  img(s, "s51_Picture_66.png", X0, 1.5, CW, 4.3, "center", "top");
  caption(s, "Attribution rule for relations: a violation is charged when either end is in a changed file, so an agent that widens a base class is charged for the subclasses it breaks in files it never opened.", 6.0, 0.8);
});
B("Method", "Where the problems live", (s) => {
  img(s, "s59_Picture_66.png", X0, 1.5, CW, 4.5, "center", "top");
  caption(s, "Inside one unit, one pull request can create the violation. Between units, each side is usually written by a different change, so these violations build up over many changes.", 6.0, 0.8);
});
// --- Detectors
function detector(s, blocks, tbl, big, lbl, note) {
  let y = 1.5;
  blocks.forEach(([txt, eqs, h]) => {
    box(s, X0, y, 6.6, h, WHITE, LINE);
    T(s, txt, { x: X0 + 0.25, y: y + 0.12, w: 6.1, h: 0.55, fontSize: 13, color: GREY });
    let ey = y + (txt.length > 140 ? 0.9 : 0.68);
    (eqs || []).forEach((e) => { const o = fit(e, X0 + 0.3, ey, 6.0, 0.45, "left", "top"); s.addImage(o); ey += o.h + 0.06; });
    y += h + 0.12;
  });
  tbl(s);
  stat(s, 7.5, 4.4, 5.23, 1.55, big, lbl, { size: 34, align: "center" });
  if (note) caption(s, note, 6.2, 0.58);
}
B("Detectors", "SRP: God Class rubric with a cohesion suppressor", (s) => detector(s, [
  ["Six size and complexity metrics; one hit per threshold reached:", ["s43_Picture_67.png"], 1.2],
  ["Cohesion: LCOM4 over the method graph (edge = shared field or a call), constructors excluded:", ["s43_Picture_70.png"], 1.3],
  ["Conceptual cohesion over TF-IDF vectors of method token bags, and the flag:", ["s43_Picture_73.png", "s43_Picture_74.png"], 1.82]],
  (s) => table(s, [["Threshold", r_("Java").text, "Python"].map((c, i) => ({ text: c, options: { align: i ? "right" : "left" } }))],
    [["class lines", "362", "250"], ["weighted methods", "45", "36"], ["methods", "20", "10"], ["method complexity", "11", "12"], ["parameters", "5", "7"], ["LCOM", "0.86", "0.8"]]
      .map((r) => [r[0], r_(r[1]), r_(r[2])]), { x: 7.5, y: 1.5, w: 5.23, colW: [2.83, 1.2, 1.2], rowH: 0.38, fontSize: 14, pad: [0.03, 0.14, 0.03, 0.14] }),
  "0.350 / 0.110", "precision, Java / Python", "Each threshold is the 90th percentile of that corpus, fixed before any label existed."));
B("Detectors", "OCP: dispatch width with a closed-set suppressor", (s) => detector(s, [
  ["A dispatch chain is an if/else if ladder or a switch branching on one subject. With b branches:", ["s44_Picture_67.png"], 1.45],
  ["closed holds when the subject's resolved type is an enumeration: a client cannot add a value. A pull request is flagged when it creates or widens such a chain.", [], 1.1]],
  (s) => table(s, [[{ text: "τ" }, { text: "Java", options: { align: "right" } }, { text: "Python", options: { align: "right" } }]],
    [["type chains", r_("3"), r_("3")], ["tag / value chains", r_("8"), r_("5")]], { x: 7.5, y: 1.5, w: 5.23, colW: [2.83, 1.2, 1.2], rowH: 0.45, fontSize: 14 }),
  "0.330 / 0.390", "precision, Java / Python", "Width does not predict truth: precision stays between 0.270 and 0.400 across every band. The sets that are closed in practice are fixed by specifications, not by the language."));
B("Detectors", "LSP: override compared with its nearest ancestor", (s) => detector(s, [
  ["For each pair (subclass method, nearest ancestor method with the same signature and a real body):", ["s45_Picture_67.png"], 1.45],
  ["Java S = refused bequest, strengthened precondition, weakened postcondition. Python S adds what no compiler checks: parameter removed, required parameter added, parameter type narrowed, return type widened.", [], 1.3]],
  (s) => table(s, [["Java signal", { text: "precision", options: { align: "right" } }]],
    [["refused bequest", r_("31/31")], ["weakened postcondition", r_("6/36")], ["strengthened precondition", r_("3/33")]], { x: 7.5, y: 1.5, w: 5.23, colW: [3.63, 1.6], rowH: 0.45, fontSize: 14 }),
  "0.420 / 0.510", "precision of the full signal set, Java / Python", "The shipped Java flag keeps refused bequest only: 64 of 64 across two samples."));
B("Detectors", "ISP: contract width and implementer stubs", (s) => detector(s, [
  ["A contract is an interface or abstract class with at least one abstract member and one implementer in the repository. Width w = abstract members; for each implementer:", ["s46_Picture_67.png"], 1.75],
  ["Java: contract fat if w ≥ 13; forced stub if stubs ≥ 2 and s ≥ 0.5. Flag if the request creates a fat contract, widens one, or leaves a forced stub. Python: flag if at least two of: w > 7; mean implementer coverage < 0.75 over ≥ 2 implementers; an implementer with forced stubs.", [], 1.55]],
  (s) => table(s, [["Members", { text: "judged", options: { align: "right" } }, { text: "precision", options: { align: "right" } }]],
    [["0–17", "43", "0.116"], ["18–29", "28", "0.071"], ["30–49", "14", "0.786"], ["50–99", "10", "0.900"], ["≥100", "5", "1.000"]].map((r) => [r[0], r_(r[1]), r_(r[2])]),
    { x: 7.5, y: 1.5, w: 5.23, colW: [2.43, 1.4, 1.4], rowH: 0.42, fontSize: 14 }),
  "0.335 / 0.425", "precision, Java / Python", "Width does separate violations here, which is why 13 was too low a bar."));
B("Detectors", "DIP: new cycles in the import graph", (s) => detector(s, [
  ["Build the internal import graph before and after the change; take strongly connected components with Tarjan's algorithm. With P(G) the module pairs inside one component:", ["s47_Picture_67.png", "s47_Picture_68.png"], 2.1],
  ["Also computed, as description only: I = Ce/(Ca + Ce), A = Na/Nc, D = |A + I − 1|. The distance D was tested as a change signal and confirmed none of 17 flags, so it describes packages and never raises a flag.", [], 1.3]],
  (s) => { box(s, 7.5, 1.5, 5.23, 2.35, LIGHT); T(s, [b("Java precision is exact: "), t("all 195 flagged pull requests were judged. In Python, 100 of 173 were judged and all were correct.")], { x: 7.75, y: 1.5, w: 4.73, h: 2.35, fontSize: 14, valign: "middle" }); },
  "0.892 / 1.000", "precision, Java / Python", null));
B("Detectors", "Calibration: same rules, two languages", (s) => {
  table(s, [["Principle", "Java", "Python"]], [
    ["SRP", "six metrics, ≥2 hits; 362 / 45 / 20 / 11 / 5 / 0.86", "same rubric; 250 / 36 / 10 / 12 / 7 / 0.8"],
    ["OCP", "type ≥3, tag ≥8 branches", "type ≥3, value ≥5 branches"],
    ["LSP", "three behavioural signals", "five signals, adding what a compiler would reject"],
    ["ISP", "contract ≥13 members, or a forced stub", "at least two of three signals, width alone never flags"],
    ["DIP", "new cyclic pairs through a touched file", "new cyclic pairs through a touched module"],
  ].map((r) => [{ text: r[0], options: { bold: true, color: PC[r[0]] } }, r[1], r[2]]), { colW: [1.6, 5.3, 5.23], rowH: 0.62, fontSize: 14 });
  caption(s, "Every threshold is the 90th percentile of its own corpus, set before any label existed; the result files were then deleted and the pass re-run, so no flag predates its threshold.", 5.6, 0.8);
});
// --- Validation
B("Validation", "Why a reading judge: from checking by hand to an LLM judge", (s) => {
  const st = [["Check by hand", "We started by reading the flagged results ourselves, to see whether each detector did a good job. It worked, but it was a very long process."],
    ["Automate the checking", "So we asked whether a data-science approach could do the checking at scale instead of a person reading everything."],
    ["LLM as judge", "Research shows that language models can judge SOLID violations (Pehlivan et al., 2025: four models, 240 manually validated examples)."],
    ["Make the task easier", "The judge does not analyse repositories. It reads an already exported sample of results, the source of each entity, and returns a label and a written reason."]];
  const cw = (CW - 0.45) / 4;
  st.forEach(([h, d], i) => {
    const x = X0 + i * (cw + 0.15);
    box(s, x, 1.5, cw, 4.2, LIGHT);
    num(s, i + 1, x + 0.25, 1.75, 0.45);
    T(s, h, { x: x + 0.25, y: 2.35, w: cw - 0.5, h: 0.5, fontSize: 16, bold: true });
    T(s, d, { x: x + 0.25, y: 2.9, w: cw - 0.5, h: 2.7, fontSize: 13, color: GREY });
  });
  caption(s, "Second check: the Java detectors were also compared with three published analysers (CK, PMD, DesigniteJava) run on the same source trees.", 5.95, 0.75);
});
B("Validation", "What the judge's disagreements are made of", (s) => {
  const cw = (CW - 0.3) / 2;
  [["Why flags fail", ["OCP: the set is fixed by a specification, not by the language (JDBC codes, protobuf types, Unicode blocks, generated parser tables)",
    "Python SRP: classes whose size a framework imposes (model heads, home-automation entities, training callbacks)", "ISP in Python: test doubles and unfinished scaffolds that stub on purpose"]],
  ["What the detectors miss", ["The three Liskov violations found in the unflagged sample are silent: an override that throws for every argument, one with an empty body, one that assigns null",
    "Structural rules catch refusals that are declared, not refusals that are quiet"]]].forEach(([h, items], i) => {
    const x = X0 + i * (cw + 0.3);
    box(s, x, 1.5, cw, 3.7, LIGHT);
    T(s, h, { x: x + 0.3, y: 1.7, w: cw - 0.6, h: 0.4, fontSize: 16, bold: true });
    T(s, bullets(items), { x: x + 0.3, y: 2.2, w: cw - 0.6, h: 2.9, fontSize: 13 });
  });
  box(s, X0, 5.45, CW, 1.3, NAVY);
  T(s, "89.7%", { x: X0 + 0.4, y: 5.45, w: 3, h: 1.3, fontFace: HEAD, fontSize: 40, bold: true, color: TEAL, valign: "middle" });
  T(s, "agreement when 174 Java entities were judged twice", { x: 4.0, y: 5.45, w: 8.5, h: 1.3, fontSize: 16, color: WHITE, valign: "middle" });
});
B("Validation", "Two refinements, and the test that separates them", (s) => {
  table(s, [["Refinement", "Derivation sample", "Java holdout", "Python, unchanged rule"]], [
    [{ text: "LSP, refused bequest only", options: { bold: true } }, "1.000 (31/31)", "1.000 (33/33)", "0.857 (6/7)"],
    [{ text: "ISP, ≥30 members", options: { bold: true } }, "0.862 (25/29)", "0.704 (19/27)", "0.200 (1/5)"],
  ], { colW: [3.4, 2.9, 2.9, 2.93], rowH: 0.6, fontSize: 15 });
  const cw = (CW - 0.3) / 2;
  [["Refused bequest is categorical: a body either is only a throw, or it is not.", "A width of 30 was chosen where the false positives stopped, and absorbed the noise of that sample."],
    ["Both rules were fixed on Java data before any Python label existed, so Python is a second, out-of-language test.", "Lesson: a rule that names a shape of code transfers; a tuned number does not."]].forEach((items, i) => {
    const x = X0 + i * (cw + 0.3);
    box(s, x, 3.6, cw, 2.6, LIGHT);
    T(s, bullets(items, { space: 12 }), { x: x + 0.3, y: 3.8, w: cw - 0.6, h: 2.3, fontSize: 15 });
  });
});
B("Validation", "“Three of your detectors are weak. Can you fix them?”", (s) => {
  const c = (txt, col) => ({ text: txt, options: { bold: true, color: col } });
  table(s, [["Principle", "Can tuning fix it?", "Evidence"]], [
    [c("SRP", PC.SRP), "Not by a threshold", "0.350 Java, 0.110 Python. The Python false positives are classes whose size a framework imposes: that needs framework awareness, not a new number"],
    [c("OCP", PC.OCP), c("No threshold exists", RED), "Precision by branch count: 0.270, 0.391, 0.316, 0.400, 0.364. Flat. A 64-branch switch over protocol codes is closed, a 5-branch one over backends is open"],
    [c("LSP", PC.LSP), c("Already done", TEALD), "0.420 → 1.000 restricted to refused bequest; holdout 33/33, Python 6/7"],
    [c("ISP", PC.ISP), c("Tried, and it failed", RED), "The ≥30 rule: 0.862 where derived, 0.704 on the holdout, 0.200 in Python, outside its own interval"],
    [c("DIP", PC.DIP), "Nothing to fix", "0.892 on a census of all 195 Java flags, 1.000 in Python"],
  ], { colW: [1.4, 2.6, 8.13], rowH: 0.8, fontSize: 13 });
  caption(s, "A reported precision is the answer to RQ2, not a defect to hide. Every rate here is already corrected by it: 7,501 SRP flags become about 2,600 genuine ones.", 6.1, 0.65);
});
B("Validation", "Why recall must be weighted", (s) => {
  box(s, X0, 1.5, 6.9, 5.2, LIGHT);
  T(s, [t("Each sample is half flagged, the population is not. For Java Liskov it holds "), b("574 flagged"), t(" override pairs and "), b("25,594 unflagged"), t(" ones.")], { x: X0 + 0.3, y: 1.7, w: 6.3, h: 0.9, fontSize: 14 });
  img(s, "s64_Picture_67.png", X0 + 0.3, 2.75, 6.3, 1.25, "center", "middle");
  T(s, [t("Counting the strata as equally common gives "), b("0.966"), t(". Weighting gives "), b("0.386"), t(". The population is the one the sample was drawn from: production entities, counted once each.")], { x: X0 + 0.3, y: 4.3, w: 6.3, h: 1.2, fontSize: 14 });
  stat(s, 7.8, 1.5, 4.93, 1.75, "0.966 → 0.386", "unweighted vs weighted recall, Java Liskov", { size: 34 });
  box(s, 7.8, 3.45, 4.93, 1.55, LIGHT);
  T(s, "The intervals are wide because a weighted recall rests on the few violations found in the unflagged stratum (three for Liskov, in 200 rows).", { x: 8.05, y: 3.45, w: 4.43, h: 1.55, fontSize: 13.5, valign: "middle" });
  box(s, 7.8, 5.2, 4.93, 1.5, LIGHT);
  T(s, "This is why more labelling would help recall, not precision.", { x: 8.05, y: 5.2, w: 4.43, h: 1.5, fontSize: 13.5, valign: "middle" });
});
B("Validation", "Precision and recall per principle, both languages", (s) => {
  const P = (k) => ({ text: k, options: { bold: true, color: PC[k] } });
  table(s, [[{ text: "Principle", options: { rowspan: 2 } }, { text: "Unit", options: { rowspan: 2 } }, { text: "Java", options: { colspan: 4, align: "center" } }, { text: "Python", options: { colspan: 4, align: "center" } }],
    ["flagged", "corr.", "prec.", "rec.", "flagged", "corr.", "prec.", "rec."].map((x) => ({ text: x, options: { align: "right" } }))], [
    [P("SRP"), "class touched", "12.2%", "4.3%", "0.350", "0.828", "11.6%", "1.3%", "0.110", "1.000"],
    [P("OCP"), "pull request", "6.7%", "2.2%", "0.330", "0.742", "6.4%", "2.5%", "0.390", "0.364"],
    [P("LSP"), "pull request", "0.4%", "0.4%", "1.000 *", "0.386 ‡", "1.0%", "0.5%", "0.510", "0.545"],
    [P("ISP"), "pull request", "6.5%", "2.2%", "0.335", "0.464", "0.6%", "0.3%", "0.425 †", "1.000"],
    [P("DIP"), "pull request", "4.6%", "4.1%", "0.892 †", "1.000", "3.5%", "3.5%", "1.000", "1.000"],
  ].map((r) => r.map((c, i) => (i > 1 ? r_(c) : c))), { colW: [1.2, 1.7, 1.15, 1.15, 1.15, 1.15, 1.15, 1.15, 1.15, 1.13], rowH: 0.5, fontSize: 14, hl: [3, 7] });
  T(s, "corrected = flagged × measured precision: the column to quote.   * Java Liskov ships as refused bequest only, precision 1.000 on 64 judged flags.   ‡ Recall is for the broader three-signal detector the sample was drawn from.   † Census, every flag judged: 195 Java DIP, 80 Python ISP. Recall is stratum-weighted; unweighted, Java LSP would read 0.966.",
    { x: X0, y: 5.2, w: CW, h: 0.9, fontSize: 12, italic: true, color: GREY });
});
B("Validation", "Second check: three published analysers (Java)", (s) => {
  table(s, [["God Class detectors, 82,553 types", { text: "Cohen's κ", options: { align: "right" } }]], [
    ["ours vs PMD GodClass", r_("0.574")], ["ours vs DesigniteJava", r_("0.531")], ["PMD vs DesigniteJava", r_("0.384")],
    [grp("Open/Closed, 63,326 types"), grp("")], ["ours vs Designite type-conditional", { text: "0.122", options: { align: "right", color: RED, bold: true } }],
    [grp("Rank correlation with CK"), { text: "ρ", options: { group: true, align: "right" } }], ["weighted methods", r_("0.977")], ["lines of code", r_("0.944")], ["cohesion (LCOM1)", r_("0.288")],
  ], { w: 5.9, colW: [4.3, 1.6], rowH: 0.47, fontSize: 14 });
  const pts = ["150 random repositories, tools at their own default thresholds", "Our rubric agrees with each tool more than the two tools agree with each other",
    "68.0% of our flags are confirmed by at least one of them", "Cohesion disagrees everywhere, including CK with itself (0.490)",
    "Open/Closed is the exception: it fires 3× as often as Designite's smells and shares only 76 types, so it rests on the judge alone"];
  pts.forEach((p, i) => { const y = 1.5 + i * 1.03; box(s, 6.85, y, 5.88, 0.9, i === 4 ? TINT : LIGHT); T(s, p, { x: 7.05, y, w: 5.48, h: 0.9, fontSize: 13.5, valign: "middle" }); });
});
B("Validation", "Is the instrument fair to each agent?", (s) => {
  T(s, "precision by agent: true positives over flags judged", { x: X0, y: 1.25, w: CW, h: 0.25, fontSize: 11, italic: true, color: GREY });
  table(s, [[{ text: "Principle", options: { rowspan: 2 } }, { text: "Java", options: { colspan: 3, align: "center" } }, { text: "Python", options: { colspan: 3, align: "center" } }],
    ["Claude", "Copilot", "Codex", "Claude", "Copilot", "Codex"].map((x) => ({ text: x, options: { align: "right" } }))], [
    ["SRP", "18/55", "10/38", "7/7", "6/46", "2/26", "3/28"], ["OCP", "23/68", "7/25", "3/7", "20/45", "7/19", "12/36"],
    ["LSP", "53/106", "22/68", "9/26", "29/73", "11/15", "11/12"], ["ISP", "35/83", "26/93", "6/24", "23/48", "6/17", "5/15"], ["DIP", "57/72", "94/98", "23/25", "53/53", "16/16", "31/31"],
  ].map((r) => [{ text: r[0], options: { bold: true, color: PC[r[0]] } }, ...r.slice(1).map(r_)]), { y: 1.6, colW: [1.9, 1.7, 1.7, 1.7, 1.7, 1.7, 1.73], rowH: 0.45, fontSize: 14 });
  box(s, X0, 4.95, CW, 1.8, LIGHT);
  T(s, bullets(["Claude Code's flags are confirmed more often than Copilot's on four of five Java principles, so its higher rates are not produced by the detector.",
    [b("Dependency Inversion is the exception in Java "), t("(0.792 against 0.959).")],
    "The judge is a Claude model and one agent is Claude Code: leniency would show up as fewer of its flags confirmed, and it does not."], { space: 6 }),
  { x: X0 + 0.3, y: 5.05, w: CW - 0.6, h: 1.6, fontSize: 13.5 });
});
// --- Results
B("Results", "Flag rate by agent, both languages", (s) => {
  T(s, "pooled %, with the average over repositories in brackets", { x: X0, y: 1.25, w: CW, h: 0.25, fontSize: 11, italic: true, color: GREY });
  table(s, [[{ text: "Principle", options: { rowspan: 2 } }, { text: "Java", options: { colspan: 3, align: "center" } }, { text: "Python", options: { colspan: 3, align: "center" } }],
    ["Claude", "Copilot", "Codex", "Claude", "Copilot", "Codex"].map((x) => ({ text: x, options: { align: "right" } }))], [
    ["SRP (authored classes)", "9.5 (8.4)", "5.1 (3.5)", "6.8 (7.4)", "9.6 (11.0)", "6.6 (10.3)", "8.9 (8.1)"],
    ["OCP", "10.6 (10.1)", "6.4 (3.0)", "2.1 (2.2)", "9.7 (9.6)", "3.5 (3.1)", "5.7 (6.6)"],
    ["LSP", "0.7 (0.3)", "0.3 (0.1)", "0.0 (0.0)", "1.6 (1.2)", "0.5 (0.3)", "0.8 (0.8)"],
    ["ISP", "8.7 (6.0)", "6.7 (4.0)", "2.9 (5.0)", "1.3 (1.0)", "0.4 (0.4)", "0.3 (0.1)"],
    ["DIP", "6.5 (5.1)", "4.1 (2.8)", "3.2 (5.4)", "5.8 (5.6)", "2.0 (1.5)", "2.6 (2.3)"],
  ].map((r) => [{ text: r[0], options: { bold: true } }, ...r.slice(1).map(r_)]), { y: 1.6, colW: [2.63, 1.6, 1.6, 1.6, 1.6, 1.6, 1.5], rowH: 0.5, fontSize: 14 });
  caption(s, "Read this only with the change-size results: the agents do not write changes of the same size, and most of this ordering follows from that.", 5.4, 0.75);
});
B("Results", "Change size: flag rates by number of files touched", (s) => {
  T(s, "Mean files per pull request:  Java: Claude 46.4, Copilot 18.5, Codex 10.9   /   Python: Claude 16.5, Copilot 7.7, Codex 9.6", { x: X0, y: 1.4, w: CW, h: 0.35, fontSize: 13, bold: true });
  table(s, [["Files", ...["Claude", "Copilot", "Codex"].map((x) => ({ text: x, options: { align: "right" } }))]], [
    [grp("OCP"), grp(""), grp(""), grp("")], ["1–3", "1.3%", "1.9%", "0.4%"], ["4–10", "7.0%", "3.5%", "1.9%"], ["11+", "31.3%", "19.3%", "8.9%"],
    [grp("DIP"), grp(""), grp(""), grp("")], ["1–3", "0.4%", "0.5%", "0.8%"], ["4–10", "1.8%", "2.4%", "3.7%"], ["11+", "22.3%", "13.7%", "12.1%"],
  ].map((r) => r[0].options ? r : [r[0], ...r.slice(1).map(r_)]), { y: 1.95, w: 6.6, colW: [2.1, 1.5, 1.5, 1.5], rowH: 0.5, fontSize: 14 });
  ["The ordering holds only among the largest changes.", "Among changes of three files or fewer, Copilot leads on Open/Closed and Codex on Dependency Inversion.",
    "A delta detector has more chances to fire when more code changes, so size has to be adjusted for, not just described."].forEach((p, i) => {
    const y = 1.95 + i * 1.45; box(s, 7.6, y, 5.13, 1.3, LIGHT); T(s, p, { x: 7.85, y, w: 4.63, h: 1.3, fontSize: 14, valign: "middle" });
  });
});
B("Results", "The joint model", (s) => {
  box(s, X0, 1.5, 6.0, 2.1, LIGHT);
  img(s, "s31_Picture_66.png", X0 + 0.3, 1.7, 5.4, 0.5, "left", "top");
  img(s, "s31_Picture_67.png", X0 + 0.3, 2.3, 5.4, 0.5, "left", "top");
  T(s, "estimated by GEE, exchangeable within repository, cluster-robust errors; Copilot is the reference.", { x: X0 + 0.3, y: 2.95, w: 5.4, h: 0.55, fontSize: 11.5, color: GREY });
  table(s, [["", { text: "Java", options: { align: "right" } }, { text: "Python", options: { align: "right" } }]], [
    ["odds per doubling of files", "1.88–1.95", "2.01–2.18"], ["Claude Code, OCP", "2.22", "2.09"], ["95% interval", "1.21–4.07", "1.44–3.04"], ["p", "0.010", "0.0001"], ["time, per month", "≈1", "≈1"],
  ].map((r) => [r[0], r_(r[1]), r_(r[2])]), { y: 3.8, w: 6.0, colW: [3.0, 1.5, 1.5], rowH: 0.48, fontSize: 14 });
  const pts = [[b("Change size dominates "), t("every principle in both languages.")], [b("One agent difference replicates: "), t("Claude Code on Open/Closed.")],
    [t("Six agent coefficients are tested in Java and ten in Python. Java alone would not pass a Bonferroni correction; Python does, so the claim rests on the replication.")],
    [t("Python's import-cycle effect (1.88, p = 0.0096) does not pass and is reported as unconfirmed.")]];
  pts.forEach((p, i) => { const y = 1.5 + i * 1.32; box(s, 6.95, y, 5.78, 1.18, LIGHT); T(s, p, { x: 7.2, y, w: 5.28, h: 1.18, fontSize: 13.5, valign: "middle" }); });
});
B("Results", "Do agents repair design, or damage it?", (s) => {
  T(s, "cycles in the touched code, before against after", { x: X0, y: 1.25, w: CW, h: 0.25, fontSize: 11, italic: true, color: GREY });
  table(s, [["", { text: "Java (4,245 PRs)", options: { align: "right" } }, { text: "Python (4,946 PRs)", options: { align: "right" } }]], [
    ["more cycles after", "188 (4.4%)", "58 (1.2%)"], ["fewer cycles after", "20 (0.5%)", "32 (0.6%)"], ["unchanged", "4,037 (95.1%)", "4,856 (98.2%)"], ["total cycles, before → after", "8,028 → 8,398", "1,485 → 1,516"],
  ].map((r) => [{ text: r[0], options: { bold: true } }, r_(r[1]), r_(r[2])]), { y: 1.6, w: 8.2, colW: [3.2, 2.5, 2.5], rowH: 0.55, fontSize: 15 });
  stat(s, 9.1, 1.6, 3.63, 2.75, "≈ 9 : 1", "more cycles added than removed in Java (188 against 20)", { size: 44, align: "center", bigH: 1.1 });
  caption(s, "Agents add cycles more often than they remove them, by about nine to one in Java. The amounts are small next to the 8,028 already present, and this is the only principle where a repair can be counted, because only Dependency Inversion stores a before count.", 4.8, 1.1);
});
B("Results", "Corrected rates, with SRP split by authorship", (s) => {
  const P = (k) => ({ text: k, options: { bold: true, color: PC[k] } });
  table(s, [[{ text: "Principle", options: { rowspan: 2 } }, { text: "Unit", options: { rowspan: 2 } }, { text: "Java", options: { colspan: 2, align: "center" } }, { text: "Python", options: { colspan: 2, align: "center" } }],
    ["flagged", "corrected", "flagged", "corrected"].map((x) => ({ text: x, options: { align: "right" } }))], [
    [P("SRP"), "class, authored", "7.7%", "2.7%", "8.9%", "1.0%"], [P("SRP"), "class, all touched", "12.2%", "4.3%", "11.6%", "1.3%"],
    [P("OCP"), "pull request", "6.7%", "2.2%", "6.4%", "2.5%"], [P("LSP"), "pull request", "0.4%", "0.4%", "1.0%", "0.5%"],
    [P("ISP"), "pull request", "6.5%", "2.2%", "0.6%", "0.3%"], [P("DIP"), "pull request", "4.6%", "4.1%", "3.5%", "3.5%"],
  ].map((r) => [r[0], r[1], ...r.slice(2).map(r_)]), { colW: [1.6, 3.0, 1.88, 1.88, 1.88, 1.89], rowH: 0.5, fontSize: 15, hl: [3, 5] });
  caption(s, "Corrected = flag rate multiplied by measured precision. The Java Liskov row is the shipped flag, refused bequest only, whose precision is 1.000.", 5.75, 0.7);
});
B("Results", "Package zones (descriptive only)", (s) => {
  img(s, "s65_Picture_66.png", X0, 1.5, CW, 4.5, "center", "top");
  caption(s, "Distance from the main sequence was tested as a change signal and confirmed none of 17 flags, so packages are described by position and never flagged.", 6.1, 0.7);
});
// --- Findings
B("Findings", "RQ1: what holds in both languages", (s) => {
  const h = (x) => ({ text: x, options: { color: TEALD, bold: true } });
  const n = (x) => ({ text: x, options: { color: RED, bold: true } });
  table(s, [["Result", "Java", "Python"]], [
    ["Change size dominates", "OR 1.88–1.95", h("holds 2.01–2.18")], ["Claude Code on Open/Closed", "2.22 (1.21–4.07)", h("holds 2.09 (1.44–3.04)")],
    ["Present far exceeds introduced", "183 vs 16", h("holds 176 vs 5")], ["Authored flagged less than edited", "7.7% vs 13.5%", h("holds 8.9% vs 12.1%")],
    ["Shape rule transfers, number does not", "1.000 vs 0.704", h("holds 0.857 vs 0.200")], ["Compiler removes a family of LSP faults", "inferred from Java", h("confirmed 46 of 51")],
    ["Merged equals unreviewed", "yes", n("does not hold")], ["SRP screen precision", "0.350", n("drops to 0.110")],
  ].map((r) => [{ text: r[0], options: { bold: true } }, r[1], r[2]]), { colW: [5.0, 3.5, 3.63], rowH: 0.55, fontSize: 15 });
});
B("Findings", "Against the state of the art: what we confirm", (s) => {
  table(s, [["Earlier finding", "What we measured", "Outcome"]], [
    ["Volume-Quality Inverse Law (Zhu, Yuecai)", "Each doubling of files touched multiplies the odds of a flag by 1.88–1.95 (Java) and 2.01–2.18 (Python), on every modelled principle", [b("Confirmed. "), t("Our strongest result, in both languages")]],
    ["Agent differences vanish after churn normalisation (Cynthia et al.)", "After adjusting for files, repository and time, only Claude Code on Open/Closed survives: 2.22 Java, 2.09 Python", [b("Confirmed, "), t("with one exception that replicates")]],
    ["Passing tests ≠ a change a maintainer accepts (Whitfill et al.)", "Merged Java pull requests are structurally indistinguishable from those closed without review", [b("Consistent. "), t("Merge status carries little structural information")]],
    ["91% correct, yet thousands of design issues (Kashif et al.)", "Violations already present outnumber those introduced by about 11:1 (Java) and 35:1 (Python) for refused bequest", [b("Consistent, "), t("though they build new projects and we edit existing ones")]],
  ].map((r) => [{ text: r[0], options: { bold: true } }, r[1], { text: r[2], options: {} }]), { colW: [3.6, 5.0, 3.53], rowH: 1.05, fontSize: 13.5 });
});
B("Findings", "Against the state of the art: where we differ", (s) => {
  table(s, [["Earlier finding", "What we measured", "Outcome"]], [
    ["SRP easiest to detect, DIP hardest (Pehlivan et al.)", "For structural detectors the order reverses: DIP is the most precise (0.892 Java, 1.000 Python), SRP the least (0.350, 0.110)", [b("Reversed, "), t("because a model reads examples while a static rule computes a whole-repository graph")]],
    ["Agents succeed at only 4.3% of dependency-control tasks, in C++ (Zhu, Haichao, NITR)", "Agents seldom introduce dependency or responsibility violations into existing Java and Python repositories", [b("Different question: "), t("that benchmark asks agents to repair structure, we ask whether they damage it")]],
    ["Erosion grows across 77% of long-horizon trajectories (SlopCodeBench)", "The time coefficient is inert for every delta principle, in both languages", [b("Not tested: "), t("our unit is one pull request, not a trajectory of successive edits")]],
  ].map((r) => [{ text: r[0], options: { bold: true } }, r[1], { text: r[2], options: {} }]), { colW: [3.6, 5.0, 3.53], rowH: 1.15, fontSize: 13.5 });
  caption(s, "Taken together with Pehlivan: a graph-based detector and a reading model fail on opposite principles, so combining them beats choosing one.", 5.9, 0.75);
});
B("Findings", "Six findings", (s) => {
  const f = [[b("What a compiler enforces decides which violations can exist: "), t("46 of 51 confirmed Python Liskov violations are faults javac rejects.")],
    [b("Width predicts Interface Segregation violations and not Open/Closed ones, "), t("because one principle is about size and the other about whether a set can grow.")],
    [b("The closed sets that matter are fixed by specifications, "), t("not by the language.")],
    [b("Most flagged problems in the touched code predate the change.")],
    [b("Classes the agents wrote are flagged less often "), t("than the classes they edit.")],
    [b("Merged code is not a biased sample of unreviewed agent code in Java, "), t("but it is cleaner than abandoned code in Python.")]];
  const cw = (CW - 0.4) / 3;
  f.forEach((runs, i) => {
    const x = X0 + (i % 3) * (cw + 0.2), y = 1.5 + Math.floor(i / 3) * 2.65;
    box(s, x, y, cw, 2.45, LIGHT); num(s, i + 1, x + 0.25, y + 0.25, 0.42);
    T(s, runs, { x: x + 0.25, y: y + 0.85, w: cw - 0.5, h: 1.5, fontSize: 14 });
  });
});
B("Findings", "Contributions and practical use", (s) => {
  const cw = (CW - 0.3) / 2;
  [["Contributions", ["A validated SOLID instrument over real agent pull requests, all five principles", "A corpus with merged, rejected and open requests",
    "A map of which principles a rule measures and which it only screens", "Evidence in two languages on where design risk sits", "A replication with the same agents in a second language"]],
  ["For a review check", ["Add refused bequest: 64/64 in Java, 6/7 in Python", "In dynamic languages, also check that an override still accepts the base's calls",
    "Do not rely on interface-width thresholds", "Treat SRP and OCP flags as prompts for discussion, not as blockers", "Structural checks cannot see relation-level damage: that needs repository history"]]]
    .forEach(([h, items], i) => {
      const x = X0 + i * (cw + 0.3);
      label(s, h, x, 1.45, cw);
      items.forEach((it, j) => { const y = 1.85 + j * 0.95; box(s, x, y, cw, 0.85, LIGHT); num(s, j + 1, x + 0.2, y + 0.23, 0.38, i ? TEALD : NAVY); T(s, it, { x: x + 0.78, y, w: cw - 0.95, h: 0.85, fontSize: 13.5, valign: "middle" }); });
    });
});
B("Findings", "Future perspectives: what the study covers, and what comes next", (s) => {
  const f = ["Link flags to later defects and change cost: this study measures conformity, not outcomes", "Resolve framework types: Liskov and Interface Segregation rates are lower bounds today",
    "Compare with more tools: none corroborates OCP (κ 0.122), none covers ISP or Python", "Classify the tasks: agents chose their own, so these are associations, not causes",
    "Collect more reviewed rejections (171 Java, 196 Python today)", "Follow repositories over time: one snapshot per pull request cannot show slow erosion",
    "Add a second dataset and archive source: 7.0% of Python source is already gone", "Grow the corpus: relation-level counts are small, so their intervals are wide",
    "Add a third language with care: Python ISP is defined differently, so raw rates differ"];
  const cw = (CW - 0.3) / 2;
  f.forEach((it, i) => {
    const col = i < 5 ? 0 : 1, row = i < 5 ? i : i - 5;
    const x = X0 + col * (cw + 0.3), y = 1.5 + row * 1.05;
    box(s, x, y, cw, 0.92, LIGHT); num(s, i + 1, x + 0.2, y + 0.27, 0.38);
    T(s, it, { x: x + 0.78, y, w: cw - 0.95, h: 0.92, fontSize: 13, valign: "middle" });
  });
});
B("Findings", "Next steps, full list", (s) => {
  const f = ["Recognise specification-fixed sets for Open/Closed, and a churn signal for what is not closed", "An Open/Closed proxy that agrees with published smells (κ = 0.122 today)",
    "A framework-aware responsibility screen for Python", "Narrow recall by sampling unflagged entities", "Exclude test doubles from Interface Segregation implementers",
    "A corpus with many reviewed rejections", "Repository history as the unit of analysis"];
  const cw = (CW - 0.3) / 2;
  f.forEach((it, i) => {
    const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4;
    const x = X0 + col * (cw + 0.3), y = 1.5 + row * 1.2;
    box(s, x, y, cw, 1.05, LIGHT); num(s, i + 1, x + 0.2, y + 0.33, 0.38, TEALD);
    T(s, it, { x: x + 0.78, y, w: cw - 0.95, h: 1.05, fontSize: 14, valign: "middle" });
  });
});

// ---- index slide + backup slides (sorted by group so slide numbers run in order down the index)
// Backup trimmed 2026-11-24 (author: "too long"): drop slides the main talk now covers, keep method, tool and validation detail
const DROP = new Set(["Three limits in the literature, and how this thesis addresses them", "Can we trust the code agents write? Five questions",
  "State of the art: what agents do to code", "State of the art: measurement and attribution", "Related work: what was done, found, and where it stops",
  "Study design: how each question is answered", "Tools: everything runs from source, on one laptop", "Algorithms: from the dataset to the facts",
  "Where the problems live", "What the judge's disagreements are made of", "Why recall must be weighted",
  "Change size: flag rates by number of files touched", "Corrected rates, with SRP split by authorship", "Package zones (descriptive only)",
  "RQ1: what holds in both languages", "Against the state of the art: what we confirm", "Against the state of the art: where we differ",
  "Six findings", "Contributions and practical use", "Next steps, full list"]);
const nBefore = backupDefs.length;
for (let i = backupDefs.length - 1; i >= 0; i--) if (DROP.has(backupDefs[i].title)) backupDefs.splice(i, 1);
if (nBefore - backupDefs.length !== DROP.size) throw new Error("backup DROP list out of date: " + (nBefore - backupDefs.length) + " of " + DROP.size);
const GORDER = ["Context", "Method", "Detectors", "Validation", "Results", "Findings"];
backupDefs.sort((a, c) => GORDER.indexOf(a.group) - GORDER.indexOf(c.group));
{
  const s = pres.addSlide({ masterName: "BACKUP", sectionTitle: currentSection });
  s.addText("Backup slides", { placeholder: "title" });
  T(s, "Click a title to jump to it. Every backup slide links back here.", { x: X0, y: 1.15, w: CW, h: 0.3, fontSize: 12, italic: true, color: GREY });
  const groups = [...new Set(backupDefs.map((d) => d.group))];
  const colsOf = [["Context", "Method"], ["Detectors", "Validation"], ["Results", "Findings"]];
  const cw = (CW - 0.5) / 3;
  colsOf.forEach((gs, ci) => {
    let y = 1.6;
    gs.forEach((g) => {
      label(s, g, X0 + ci * (cw + 0.25), y, cw);
      y += 0.3;
      backupDefs.forEach((d, i) => {
        if (d.group !== g) return;
        const no = INDEX_NO + 1 + i;
        const tt = d.title.replace(/[“”]/g, "");
        const hh = tt.length > 56 ? 0.38 : 0.22;
        T(s, [{ text: String(no) + "  ", options: { color: MUTED } }, { text: tt, options: { color: NAVY, hyperlink: { slide: no } } }],
          { x: X0 + ci * (cw + 0.25), y, w: cw, h: hh, fontSize: 10, valign: "top" });
        y += hh + 0.02;
      });
      y += 0.12;
    });
  });
  T(s, [{ text: "Backup", options: { bold: true, color: TEALD } }], { x: X0, y: 6.98, w: 3, h: 0.3, fontSize: 10, valign: "middle" });
  if (groups.length !== 6) throw new Error("groups: " + groups);
}
backupDefs.forEach((d) => {
  const s = pres.addSlide({ masterName: "BACKUP", sectionTitle: currentSection });
  s.addText(d.title, { placeholder: "title" });
  backupFooter(s);
  d.build(s);
});

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  const head = ["Evaluating Coding Agent Quality: presenter script",
    "One block per slide, in slide order. The same text is in the PowerPoint speaker notes.",
    `Main talk: slides 1-${MAIN_COUNT}, about 20-22 minutes. If time is short, say only one sentence on slides 2, 3, 5, 9, 10 and 20 (the two key-study slides are summed up by the table on slide 11). Backup slides (${INDEX_NO} onward) have no script: open the backup index (slide ${INDEX_NO}) to answer questions.`, ""];
  const body = SCRIPT.map(([n, title, notes]) => `--- Slide ${n}: ${title} ---\n${notes}\n`);
  fs.writeFileSync(path.join(__dirname, "presenter_script.new.txt"), head.join("\n") + "\n" + body.join("\n"));
  console.log("wrote", OUT, "main", MAIN_COUNT, "backup", backupDefs.length + 1);
})();
