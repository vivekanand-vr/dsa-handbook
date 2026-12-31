// Cuts the rendered HTML of a note into pieces, so that pictures can stand where the markdown has lists, tables and text trees.

export type Branch = { text: string; answer?: string; refs: string[]; kids: Branch[] };

/** Reads the "+-- condition -> technique [01]" trees of the overview pages. */
export function parseChooser(source: string): Branch[] {
  const roots: Branch[] = [];
  let path: { depth: number; node: Branch }[] = [];
  let last: Branch | undefined;
  const fill = (node: Branch, raw: string) => {
    let s = raw.trim();
    const ref = /\s*\[(\d\d[^\]]*)\]/.exec(s);
    if (ref) {
      node.refs.push(ref[1].replace(/\s+/g, ' '));
      s = (s.slice(0, ref.index) + ' ' + s.slice(ref.index + ref[0].length)).trim();
    }
    return s;
  };
  for (const line of source.split(/\r?\n/)) {
    if (/^[|\s]*$/.test(line)) continue;
    const branch = /^([|\s]*)\+--\s*(.*)$/.exec(line);
    if (!branch && /^[|\s]/.test(line)) {
      // a continued line belongs to the item above it
      if (!last) return [];
      const s = fill(last, line.replace(/^[|\s]*/, ''));
      if (s.startsWith('-> ')) last.answer = s.slice(3).trim();
      else if (last.answer) last.answer += ' ' + s;
      else last.text += ' ' + s;
      continue;
    }
    const node: Branch = { text: '', refs: [], kids: [] };
    const s = fill(node, branch ? branch[2] : line);
    const cut = s.search(/->\s/);
    node.text = (cut < 0 ? s : s.slice(0, cut)).trim();
    if (cut >= 0) node.answer = s.slice(cut + 2).trim();
    if (branch) {
      const depth = branch[1].length;
      path = path.filter((p) => p.depth < depth);
      const parent = path.at(-1);
      if (!parent) return [];
      parent.node.kids.push(node);
      path.push({ depth, node });
    } else {
      roots.push(node);
      path = [{ depth: -1, node }];
    }
    last = node;
  }
  return roots;
}

export type Solution = { route: string; blurb: string };
export type Part =
  | { k: 'html'; html: string }
  | { k: 'story' }
  | { k: 'run' }
  | { k: 'chooser'; source: string }
  | { k: 'notes'; rest: string }
  | { k: 'solutions'; items: Solution[]; small: boolean };

const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const hrefs = (html: string) => [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)].map((m) => m[1]);
/** Like String.replace, but the replacement is a part and the text around it stays HTML. */
function swap(parts: Part[], find: RegExp, make: (m: RegExpExecArray) => Part[] | null): Part[] {
  return parts.flatMap((p) => {
    if (p.k !== 'html') return [p];
    const out: Part[] = [];
    let from = 0;
    for (const m of p.html.matchAll(find)) {
      const made = make(m as RegExpExecArray);
      if (!made) continue;
      out.push({ k: 'html', html: p.html.slice(from, m.index) }, ...made);
      from = m.index + m[0].length;
    }
    return [...out, { k: 'html', html: p.html.slice(from) }];
  });
}

/** routeOf turns a link into the route of a solution, or null when it leads somewhere else. */
export function splitNote(html: string, body: string, o: { story: boolean; run: boolean; overview: boolean; routeOf: (href: string) => string | null; isNote: (href: string) => boolean }): Part[] {
  let parts: Part[] = [{ k: 'html', html }];

  // "→ file.cpp, file.cpp" below a section
  parts = swap(parts, /<p>→ ([\s\S]*?)<\/p>/g, (m) => {
    const routes = hrefs(m[1]).map(o.routeOf);
    const other = plain(m[1].replace(/<a [\s\S]*?<\/a>/g, '')).replace(/[,·\s]|and/g, '');
    if (!routes.length || routes.includes(null) || other) return null;
    return [{ k: 'solutions', small: true, items: routes.map((route) => ({ route: route!, blurb: '' })) }];
  });

  // the table of problems at the end of a note
  parts = swap(parts, /(<h2 [^>]*>[^<]*(?:Related Problems|Problem in This Module)[\s\S]*?<\/h2>\s*)(<table>[\s\S]*?<\/table>)/g, (m) => {
    const items: Solution[] = [];
    for (const [, tr] of m[2].matchAll(/<tr>([\s\S]*?)<\/tr>/g)) {
      const cells = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1]);
      if (!cells.length) continue;
      const at = cells.findIndex((c) => hrefs(c).some((h) => o.routeOf(h)));
      const found = at < 0 ? [] : hrefs(cells[at]).map(o.routeOf);
      if (found.length !== 1 || !found[0]) return null;
      items.push({ route: found[0], blurb: cells.filter((_, i) => i > 0 && i !== at).map((c) => c.replace(/<\/?a\b[^>]*>/g, '')).join(', ') });
    }
    return items.length ? [{ k: 'html', html: m[1] }, { k: 'solutions', small: false, items }] : null;
  });

  if (o.overview) {
    const source = /^## Which[^\n]*\n[\s\S]*?^```[^\n]*\n([\s\S]*?)^```/m.exec(body.replace(/\r\n/g, '\n'))?.[1];
    if (source && parseChooser(source).length) parts = swap(parts, /(<h2 [^>]*>Which[\s\S]*?<\/h2>[\s\S]*?)<pre[\s\S]*?<\/pre>/g, (m) => [{ k: 'html', html: m[1] }, { k: 'chooser', source }]);
    let first = true;
    parts = swap(parts, /<table>([\s\S]*?)<\/table>/g, (m) => {
      if (!first || !hrefs(m[1]).some(o.isNote)) return null;
      first = false;
      // rows that lead out of the module stay, as a short list of further reading
      const rest = [...m[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1])).filter((c) => c.length > 2 && !hrefs(c[1]).some(o.isNote));
      return [{ k: 'notes', rest: rest.map((c) => `<li>${c[1]}: ${c[2]}</li>`).join('') }];
    });
    return parts;
  }

  // the pictures open the note, the animation follows the first section
  const at = html.indexOf('<h2');
  if (at >= 0 && (o.story || o.run)) {
    let seen = 0;
    parts = swap(parts, /<h2 (?![^>]*id="table-of-contents")/g, (m) => {
      seen++;
      const head: Part = { k: 'html', html: m[0] };
      if (seen === 1 && o.story) return [{ k: 'story' }, head];
      if (seen === 2 && o.run) return [{ k: 'run' }, head];
      return null;
    });
  }
  return parts;
}
