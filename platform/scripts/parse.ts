// Turns one C++ file in the repo's house format into structured data.
// Pure functions only: no file access here, so everything is unit-testable.

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'pre'; text: string }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'ul'; items: Block[][] }
  | { t: 'ol'; style: '1' | 'a'; start: number; items: Block[][] };

export type Cost = { label: string; value: string; why: string };

export type Approach = {
  title: string;
  body: Block[];
  /** which version the steps describe, from "Algorithm Steps (space optimized)" */
  stepsFor: string;
  steps: Block[];
  costs: Cost[];
  notes: Block[];
  code: string;
};

export type Slide = { title: string; kind: 'setup' | 'step' | 'result'; blocks: Block[] };
export type DryRun = { title: string; slides: Slide[]; after: { title: string; blocks: Block[] }[] };

export type ParsedFile = {
  source: { site: string; id: string } | null;
  statement: Block[];
  examples: string;
  approaches: Approach[];
  costs: Cost[];
  driver: string;
  dryRuns: DryRun[];
};

const indentOf = (l: string) => l.length - l.trimStart().length;
const blank = (l: string) => l.trim() === '';

export function dedent(lines: string[]): string[] {
  const used = lines.filter((l) => !blank(l));
  const min = used.length ? Math.min(...used.map(indentOf)) : 0;
  return lines.map((l) => (blank(l) ? '' : l.slice(min).trimEnd()));
}

export function trimBlank(lines: string[]): string[] {
  let a = 0;
  let b = lines.length;
  while (a < b && blank(lines[a])) a++;
  while (b > a && blank(lines[b - 1])) b--;
  return lines.slice(a, b);
}

const BULLET = /^(\s*)- +(?=\S)/;
const NUMBER = /^(\s*)(\d+|[a-h])[.)] +(?=\S)/;

// Column-aligned text (ASCII art, aligned code) has gaps that prose never has.
const isAligned = (l: string) => /\S {3,}\S/.test(l) || /^\s*[|+\\/^]/.test(l);

export function parseTable(lines: string[]): Block {
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const rows = lines.filter((l) => !/^\s*\|[\s\-:|+]+\|?\s*$/.test(l)).map(cells);
  return { t: 'table', head: rows[0] ?? [], rows: rows.slice(1) };
}

// A pipe table needs a |---| rule under its header; anything else with pipes is a drawing.
function tableEnd(lines: string[], i: number): number {
  if (!/^\s*\|.*\|\s*$/.test(lines[i] ?? '')) return i;
  if (!/^\s*\|[\s:|-]*-{2,}[\s:|-]*\|\s*$/.test(lines[i + 1] ?? '')) return i;
  let j = i;
  while (j < lines.length && /^\s*\|/.test(lines[j])) j++;
  return j;
}

/** Parses the prose dialect used in the comments: paragraphs, lists, headings, drawings. */
export function parseBlocks(input: string[]): Block[] {
  const lines = trimBlank(dedent(input));
  const out: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    if (blank(lines[i])) {
      i++;
      continue;
    }

    const table = tableEnd(lines, i);
    if (table > i) {
      out.push(parseTable(lines.slice(i, table)));
      i = table;
      continue;
    }

    if (/^\s*-{4,}\s*$/.test(lines[i + 1] ?? '')) {
      out.push({ t: 'h', text: lines[i].trim() });
      i += 2;
      continue;
    }

    const marker = lines[i].match(BULLET) ?? lines[i].match(NUMBER);
    if (marker) {
      const ordered = !BULLET.test(lines[i]);
      const base = marker[1].length;
      const same = ordered ? NUMBER : BULLET;
      const letters = ordered && /[a-h]/.test(marker[2]);
      const items: Block[][] = [];
      while (i < lines.length) {
        const m = lines[i].match(same);
        if (!m || m[1].length !== base || (ordered && /[a-h]/.test(m[2]) !== letters)) break;
        const body = [' '.repeat(m[0].length) + lines[i].slice(m[0].length)];
        i++;
        while (i < lines.length) {
          if (blank(lines[i])) {
            const next = lines.slice(i).find((l) => !blank(l));
            if (!next || indentOf(next) <= base) break;
          } else if (indentOf(lines[i]) <= base) break;
          body.push(lines[i++]);
        }
        items.push(parseItem(body, m[0].length));
        // blank lines between items of one list
        let k = i;
        while (k < lines.length && blank(lines[k])) k++;
        const nm = lines[k]?.match(same);
        if (nm && nm[1].length === base) i = k;
      }
      const start = ordered ? (letters ? marker[2].charCodeAt(0) - 96 : Number(marker[2])) : 1;
      out.push(ordered ? { t: 'ol', style: letters ? 'a' : '1', start, items } : { t: 'ul', items });
      continue;
    }

    // paragraph or drawing: everything up to a blank line or a list marker at this level
    const chunk: string[] = [];
    while (i < lines.length && !blank(lines[i])) {
      if (chunk.length && tableEnd(lines, i) > i) break;
      if (chunk.length && (BULLET.test(lines[i]) || /^\s*1[.)] /.test(lines[i]))) break;
      if (chunk.length && /^\s*-{4,}\s*$/.test(lines[i + 1] ?? '')) break;
      chunk.push(lines[i++]);
    }
    out.push(...splitProse(chunk));
  }
  return mergePre(out);
}

// Inside a list item, continuation lines sit under the text; deeper lines are code or a drawing.
function parseItem(body: string[], textCol: number): Block[] {
  const first = body[0];
  const normal = body.map((l) => (blank(l) ? '' : l));
  const head: string[] = [first];
  let i = 1;
  while (i < normal.length && !blank(normal[i])) {
    const l = normal[i];
    if (BULLET.test(l) || /^\s*(1|a)[.)] /.test(l)) break;
    // "While curr:" followed by deeper lines introduces code, not more prose
    const opens = /[:{]$/.test(normal[i - 1].trim());
    if (indentOf(l) >= textCol + 2 && (opens || isAligned(l) || indentOf(l) >= textCol + 4)) break;
    head.push(l);
    i++;
  }
  const blocks: Block[] = [{ t: 'p', text: joinProse(head) }];
  let rest = normal.slice(i);
  while (rest.length) {
    rest = trimBlank(rest);
    if (!rest.length) break;
    if (BULLET.test(rest[0]) || NUMBER.test(rest[0])) {
      blocks.push(...parseBlocks(rest));
      break;
    }
    let j = 0;
    const deep = indentOf(rest[0]) >= textCol + 2;
    while (
      j < rest.length &&
      !blank(rest[j]) &&
      !BULLET.test(rest[j]) &&
      indentOf(rest[j]) >= textCol + 2 === deep
    )
      j++;
    if (j === 0) j = 1;
    const part = rest.slice(0, j);
    blocks.push(deep ? { t: 'pre', text: dedent(part).join('\n') } : { t: 'p', text: joinProse(part) });
    rest = rest.slice(j);
  }
  return blocks;
}

const joinProse = (lines: string[]) => lines.map((l) => l.trim()).join(' ').replace(/ {2,}/g, ' ');

// Prose keeps one left edge and single spaces. Anything else must keep its columns.
function splitProse(chunk: string[]): Block[] {
  const base = indentOf(chunk[0]);
  const runs: { deep: boolean; lines: string[] }[] = [];
  for (const l of chunk) {
    const deep = indentOf(l) > base;
    if (indentOf(l) < base) return [{ t: 'pre', text: chunk.join('\n') }];
    if (runs.at(-1)?.deep !== deep) runs.push({ deep, lines: [] });
    runs.at(-1)!.lines.push(l);
  }
  const isProse = (ls: string[]) => {
    const wordy = ls.join(' ').split(/\s+/).filter((w) => /^[A-Za-z'’,.;:()-]{2,}$/.test(w)).length;
    if (ls.some((l) => isAligned(l) || /(-->|<--|={4,}|\^\^)|[;{}]$/.test(l))) return false;
    return wordy >= 4 || (ls.length === 1 && ls[0].trim().endsWith(':'));
  };
  if (!runs.filter((r) => !r.deep).every((r) => isProse(r.lines))) return [{ t: 'pre', text: chunk.join('\n') }];
  return runs.map((r) => (r.deep ? { t: 'pre', text: r.lines.join('\n') } : { t: 'p', text: joinProse(r.lines) }));
}

function mergePre(blocks: Block[]): Block[] {
  const out: Block[] = [];
  for (const b of blocks) {
    const last = out.at(-1);
    if (b.t === 'pre' && last?.t === 'pre') last.text += '\n\n' + b.text;
    else out.push({ ...b });
  }
  for (const b of out) if (b.t === 'pre') b.text = dedent(b.text.split('\n')).join('\n');
  return out;
}

// "O(n log n) - single pass, ..." -> value + reason; dashes inside parentheses belong to the value
export function splitCost(label: string, text: string): Cost {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++;
    if (text[i] === ')') depth--;
    const dash = text.slice(i).match(/^\s+[-–—]\s+/);
    if (depth <= 0 && dash) {
      return { label, value: text.slice(0, i).trim(), why: text.slice(i + dash[0].length).trim() };
    }
  }
  const m = text.match(/^(O\((?:[^()]|\([^()]*\))*\))[\s,:;]+(.+)$/s);
  if (m) return { label, value: m[1], why: m[2].trim() };
  return { label, value: text.trim(), why: '' };
}

/** Complexity lines, plus whatever remarks the author left after them. */
export function parseCosts(lines: string[]): { costs: Cost[]; rest: string[] } {
  const costs: Cost[] = [];
  const rest: string[] = [];
  let kind = '';
  let cur: { label: string; text: string } | null = null;
  // one cost per version of the solution: "Space Complexity: memoization O(n) - ..." / "tabulation O(n) - ..."
  const VERSION = /^([a-z][a-z-]+)\s+(O\(.*)$/;
  let versions = false;
  const flush = () => {
    if (cur?.text.trim()) costs.push(splitCost(cur.label, cur.text.trim()));
    cur = null;
  };
  for (const [i, raw] of lines.entries()) {
    const l = raw.trim();
    const head = l.match(/^(Time|Space) Complexity\s*(\([^)]*\))?\s*:\s*(.*)$/i);
    const sub = l.match(/^(Best|Average|Worst)(?: case)?\s*:\s*(.*)$/i);
    if (head) {
      flush();
      kind = head[1][0].toUpperCase() + head[1].slice(1).toLowerCase();
      const v = head[3].match(VERSION);
      versions = !!v && VERSION.test((lines[i + 1] ?? '').trim());
      cur = versions ? { label: `${kind}, ${v![1]}`, text: v![2] } : { label: kind + (head[2] ? ' ' + head[2] : ''), text: head[3] };
    } else if (versions && VERSION.test(l)) {
      flush();
      const v = l.match(VERSION)!;
      cur = { label: `${kind}, ${v[1]}`, text: v[2] };
    } else if (sub && kind) {
      flush();
      cur = { label: `${kind}, ${sub[1].toLowerCase()} case`, text: sub[2] };
    } else if (!l) {
      if (cur?.text) flush();
      if (rest.length) rest.push('');
    } else if (cur && !rest.length) cur.text += ' ' + l;
    else rest.push(raw);
  }
  flush();
  return { costs, rest };
}

function parseApproachComment(comment: string): Omit<Approach, 'code'> {
  const lines = dedent(comment.split('\n'));
  const at = lines.findIndex((l) => /^\s*Approach\b[^:]*:/.test(l));
  const first = lines[at] ?? '';
  let title = first.replace(/^\s*Approach[^:]*:\s*/, '').trim();
  let from = at + 1;
  // titles sometimes wrap onto the next line
  while (from < lines.length && !blank(lines[from]) && !BULLET.test(lines[from]) && !/^-{4,}/.test(lines[from].trim())) {
    if (/^(Algorithm Steps|Time Complexity|Space Complexity)/.test(lines[from].trim())) break;
    title += ' ' + lines[from++].trim();
  }
  const rest = lines.slice(from);
  const costAt = rest.findIndex((l) => /^\s*(Time|Space) Complexity/i.test(l));
  const upto = costAt < 0 ? rest.length : costAt;
  const stepAt = rest.slice(0, upto).findIndex((l) => /^\s*Algorithm Steps/i.test(l));
  const body = rest.slice(0, stepAt < 0 ? upto : stepAt);
  const stepsFor = rest[stepAt]?.match(/\(([^)]+)\)/)?.[1] ?? '';
  let steps = stepAt < 0 ? [] : rest.slice(stepAt + 1, upto);
  if (/^\s*-{4,}/.test(steps[0] ?? '')) steps = steps.slice(1);
  const { costs, rest: notes } = parseCosts(costAt < 0 ? [] : rest.slice(costAt));
  return { title: title.trim(), body: parseBlocks(body), stepsFor, steps: parseBlocks(steps), costs, notes: parseNotes(notes) };
}

const isRule = (l: string) => /^\s*-{20,}\s*$/.test(l);
const isBigRule = (l: string) => /^\s*={20,}\s*$/.test(l);

function slideFrom(chunk: string[], fallback: string): Slide | null {
  const lines = trimBlank(dedent(chunk));
  if (!lines.length) return null;
  const first = lines[0].trim();
  const second = lines.slice(1).find((l) => !blank(l));
  const isReturn = /\bRETURN\b/.test(first) || /^(Loop ends|End of|Done|Result|Final)/i.test(first);
  // the first line is a heading when the rest hangs below it
  const headed = first.length <= 90 && (isReturn || (!!second && indentOf(second) > 0)) && !/^\|/.test(first);
  const kind = isReturn ? 'result' : 'step';
  if (!headed) return { title: fallback, kind, blocks: tracePre(lines) };
  return { title: first.replace(/\s{2,}/g, '   '), kind, blocks: tracePre(lines.slice(1)) };
}

// Trace text keeps its exact columns, except real tables and full sentences.
function tracePre(lines: string[]): Block[] {
  const out: Block[] = [];
  let buf: string[] = [];
  const flush = () => {
    const b = trimBlank(buf);
    if (b.length) out.push({ t: 'pre', text: dedent(b).join('\n') });
    buf = [];
  };
  for (let i = 0; i < lines.length; ) {
    const j = tableEnd(lines, i);
    if (j > i) {
      flush();
      out.push(parseTable(lines.slice(i, j)));
      i = j;
    } else buf.push(lines[i++]);
  }
  flush();
  return out;
}

// Some chunks hold several iterations separated by blank lines ("MINUTE 1", "MINUTE 2", ...).
function splitIterations(chunk: string[]): string[][] {
  const lines = trimBlank(dedent(chunk));
  const parts: string[][] = [[]];
  for (let i = 0; i < lines.length; i++) {
    const starts =
      i > 0 &&
      blank(lines[i - 1]) &&
      !blank(lines[i]) &&
      indentOf(lines[i]) === 0 &&
      !blank(lines[i + 1] ?? '') &&
      indentOf(lines[i + 1]) > 0 &&
      !/^\|/.test(lines[i]);
    if (starts && parts.at(-1)!.some((l) => !blank(l))) parts.push([]);
    parts.at(-1)!.push(lines[i]);
  }
  return parts;
}

function parseNotes(lines: string[]): Block[] {
  // "Title:\n  indented text" pairs become a heading followed by its body
  const src = trimBlank(dedent(lines));
  const out: Block[] = [];
  let i = 0;
  while (i < src.length) {
    if (blank(src[i])) {
      i++;
      continue;
    }
    const chunk: string[] = [];
    while (i < src.length && !blank(src[i])) chunk.push(src[i++]);
    if (chunk.length > 1 && indentOf(chunk[0]) === 0 && /:$/.test(chunk[0]) && chunk.slice(1).every((l) => indentOf(l) > 0)) {
      out.push({ t: 'h', text: chunk[0].replace(/:$/, '') }, ...parseBlocks(chunk.slice(1)));
    } else out.push(...parseBlocks(chunk));
  }
  return out;
}

export function parseDryRunComment(comment: string): DryRun[] {
  const lines = comment.split('\n').map((l) => l.trimEnd());
  // sections are introduced by   ====\n title (1+ lines)\n ====
  const sections: { title: string; body: string[] }[] = [];
  for (let i = 0; i < lines.length; ) {
    if (isBigRule(lines[i])) {
      let j = i + 1;
      const max = /^\s*DRY RUN/i.test(lines[j] ?? '') ? 20 : 6;
      while (j < lines.length && !isBigRule(lines[j]) && j - i <= max) j++;
      if (j < lines.length && isBigRule(lines[j]) && j > i + 1) {
        // a remark inside the banner belongs to the setup, not to the title
        const banner = lines.slice(i + 1, j);
        const gap = banner.findIndex(blank);
        const title = (gap > 0 ? banner.slice(0, gap) : banner).map((l) => l.trim()).join(' ').trim();
        sections.push({ title, body: gap > 0 ? [...trimBlank(banner.slice(gap)), ''] : [] });
        i = j + 1;
        continue;
      }
      i++;
      continue;
    }
    sections.at(-1)?.body.push(lines[i]);
    i++;
  }

  const runs: DryRun[] = [];
  for (const s of sections) {
    if (!/^DRY RUN/i.test(s.title)) {
      if (!runs.length) runs.push({ title: s.title, slides: [], after: [] });
      runs.at(-1)!.after.push({ title: s.title, blocks: parseNotes(s.body) });
      continue;
    }
    const run: DryRun = { title: s.title.replace(/^DRY RUN\s*(\d*)\s*:?\s*/i, '').replace(/^of /, '').replace(/ {2,}/g, '  '), slides: [], after: [] };

    // "Summary table" without its own ==== banner ends the trace
    let body = s.body;
    const cut = body.findIndex((l) => /^\s*Summary( table)?:?\s*$/i.test(l));
    let tail: string[] = [];
    if (cut >= 0) {
      tail = body.slice(cut + 1);
      body = body.slice(0, cut);
    }

    const chunks: string[][] = [[]];
    for (const l of body) isRule(l) ? chunks.push([]) : chunks.at(-1)!.push(l);

    const setup = trimBlank(dedent(chunks[0]));
    if (setup.length) run.slides.push({ title: 'Setup', kind: 'setup', blocks: tracePre(setup) });
    let n = 0;
    for (const c of chunks.slice(1)) {
      for (const part of splitIterations(c)) {
        const slide = slideFrom(part, `Step ${n + 1}`);
        if (slide) {
          run.slides.push(slide);
          n++;
        }
      }
    }
    if (tail.some((l) => !blank(l))) run.after.push({ title: 'Summary', blocks: parseNotes(tail) });
    runs.push(run);
  }
  return runs;
}

const FN = /^(?!struct|class|using|typedef|const |#|\/\/|return|else)[A-Za-z_][\w:<>,&*\s\[\]]*?\b([A-Za-z_]\w*)\s*\([^;]*$/;

// Input builders and printers support main(); moving them keeps the solution readable.
export function splitHelpers(code: string, stem: string): { solution: string; helpers: string } {
  const lines = code.split('\n');
  const starts: { line: number; name: string }[] = [];
  lines.forEach((l, i) => {
    if (indentOf(l) === 0 && l) {
      const m = l.match(FN);
      if (m) starts.push({ line: i, name: m[1] });
    }
  });
  const owns = /build|construct|from|serialize|create|representation/.test(stem);
  let cut = lines.length;
  for (let k = starts.length - 1; k > 0; k--) {
    const { name, line } = starts[k];
    const helper = /^(print|free|delete|destroy|show|display)/i.test(name) || (!owns && /^(build|make|create)/i.test(name));
    if (!helper || (/^delete/i.test(name) && /delete|remove/.test(stem))) break;
    let from = line;
    while (from > 0 && /^\/\//.test(lines[from - 1])) from--;
    cut = from;
  }
  return {
    solution: trimBlank(lines.slice(0, cut)).join('\n'),
    helpers: trimBlank(lines.slice(cut)).join('\n'),
  };
}

export function parseFile(raw: string, stem: string): ParsedFile {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\t/g, '    ');
  const lines = text.split('\n');

  // ---- header: // Q: ... // Example: ...
  let source: ParsedFile['source'] = null;
  let statement: Block[] = [];
  let examples = '';
  const q = lines.findIndex((l) => /^\/\/ Q:/.test(l));
  let bodyFrom = 0;
  if (q >= 0) {
    // the header is every // line (and blank gap) before the first comment block or code
    const head: string[] = [];
    let i = q;
    while (i < lines.length && (/^\/\//.test(lines[i]) || blank(lines[i]))) {
      head.push(blank(lines[i]) ? '' : lines[i].slice(2).replace(/^ /, '').replace(/\s+\/\/\s*$/, ''));
      i++;
    }
    bodyFrom = i;
    head[0] = head[0].replace(/^Q:\s*/, '');
    const m = head[0].match(/^\((LeetCode|GfG|GeeksforGeeks|GFG|Coding Ninjas|CodeStudio)\s*#?([^)]*)\)\s*/i);
    if (m) {
      const site = /^g/i.test(m[1]) ? 'GeeksforGeeks' : m[1];
      source = { site, id: m[2].trim() };
      head[0] = head[0].slice(m[0].length);
    }
    const ex = head.findIndex((l) => /^\s*Examples?\b[^:]*:?/.test(l));
    const st = ex < 0 ? head : head.slice(0, ex);
    // continuation lines are aligned under the text after "Q: "
    const pad = st.slice(1).filter((l) => !blank(l));
    const shift = pad.length ? Math.min(...pad.map(indentOf)) : 0;
    statement = parseBlocks(st.map((l, k) => (k === 0 ? l : l.slice(Math.min(shift, indentOf(l))))));
    if (ex >= 0) {
      let e = head.slice(ex);
      if (/^\s*Examples?\s*:?\s*$/.test(e[0])) e = e.slice(1);
      examples = trimBlank(dedent(e)).join('\n');
    }
  }

  // ---- body: alternate /* comments */ and code
  const body = lines.slice(bodyFrom).join('\n');
  const parts: { c: boolean; text: string }[] = [];
  let pos = 0;
  for (const m of body.matchAll(/^[ \t]*\/\*([\s\S]*?)\*\/[ \t]*$/gm)) {
    parts.push({ c: false, text: body.slice(pos, m.index) }, { c: true, text: m[1] });
    pos = m.index! + m[0].length;
  }
  parts.push({ c: false, text: body.slice(pos) });

  const approaches: Approach[] = [];
  const costs: Cost[] = [];
  const dryRuns: DryRun[] = [];
  let driver = '';
  let loose = '';
  let inDriver = false;

  for (const p of parts) {
    // a follow-up solution introduced by a ruled heading instead of "Approach:"
    if (p.c) p.text = p.text.replace(/^\s*-{20,}\s*\n\s*(?:OPTIMISATION|OPTIMIZATION|ALTERNATIVE)\s*:([^\n]*)\n\s*-{20,}/i, '\n    Approach 2:$1');
    if (p.c) {
      if (/^\s*DRY RUN/im.test(p.text)) dryRuns.push(...parseDryRunComment(p.text));
      else if (/^\s*Approach\b[^:\n]*:/m.test(p.text)) {
        approaches.push({ ...parseApproachComment(p.text), code: '' });
        inDriver = false;
      } else if (/^\s*Time Complexity/im.test(p.text) && approaches.length <= 1) costs.push(...parseCosts(p.text.split('\n')).costs);
      else if (p.text.trim()) {
        const c = `/*${p.text}*/\n`;
        if (inDriver) driver += c;
        else if (approaches.length) approaches.at(-1)!.code += c;
        else loose += c;
      }
      continue;
    }
    let code = p.text.replace(/^#include.*$/gm, '').replace(/^using namespace std;[ \t]*$/gm, '');
    if (!code.trim()) continue;
    const m = code.search(/^int main\s*\(/m);
    if (m >= 0) {
      const before = code.slice(0, m);
      if (approaches.length) approaches.at(-1)!.code += before;
      else loose += before;
      driver += code.slice(m);
      inDriver = true;
    } else if (inDriver) driver += code;
    else if (approaches.length) approaches.at(-1)!.code += code;
    else loose += code;
  }

  const tidy = (s: string) => trimBlank(s.split('\n')).join('\n').replace(/\n{3,}/g, '\n\n');
  if (!approaches.length) approaches.push({ title: '', body: [], stepsFor: '', steps: [], costs: [], notes: [], code: loose });
  else if (loose.trim()) approaches[0].code = loose + '\n' + approaches[0].code;

  const last = approaches.at(-1)!;
  const { solution, helpers } = splitHelpers(tidy(last.code), stem);
  last.code = solution;
  for (const a of approaches) a.code = tidy(a.code);

  return { source, statement, examples, approaches, costs, dryRuns, driver: tidy(helpers + '\n\n' + tidy(driver)) };
}
