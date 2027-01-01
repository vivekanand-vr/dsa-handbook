// Maps the repo's folders and file names to site modules, titles and URLs.
// The markdown link rewriter and the extractor both use this, so links always agree with pages.
import fs from 'node:fs';
import path from 'node:path';

export const REPO = path.resolve(import.meta.dirname, '../..');

export type Entry = {
  file: string; // repo-relative, forward slashes
  route: string; // site path without the base
  module: string;
  section: string;
  order: string;
  stem: string;
  title: string;
};
export type NoteEntry = Entry & { heading: string };
export type ModuleInfo = { slug: string; title: string; folder: string; number: string; sections: { slug: string; title: string }[] };

const SMALL = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'from', 'in', 'into', 'of', 'on', 'or', 'the', 'to', 'with']);
const EXACT: Record<string, string> = {
  ll: 'LL', dll: 'DLL', dna: 'DNA', bst: 'BST', bs: 'BS', lca: 'LCA', lru: 'LRU', xor: 'XOR', gcd: 'GCD', lcm: 'LCM', bfs: 'BFS', dfs: 'DFS',
  dag: 'DAG', atoi: 'atoi', sqrt: 'Square Root', ii: 'II', iii: 'III', iv: 'IV', '2d': '2D', '1s': '1s', k: 'K', m: 'M', n: 'N',
  kahns: "Kahn's", prims: "Prim's", kruskals: "Kruskal's", mst: 'MST', ops: 'Operations', dijkstras: "Dijkstra's", pascals: "Pascal's", kadanes: "Kadane's", painters: "Painter's",
  // spelling slips in file names that should not reach page titles
  angram: 'Anagram', paranthesis: 'Parenthesis', occurences: 'Occurrences', occurances: 'Occurrences', occuring: 'Occurring', min: 'Minimum', max: 'Maximum',
};

// file names that are too terse to be a page title on their own
const TITLES: Record<string, string> = {
  rotate: 'Rotate Matrix', set_zeros: 'Set Matrix Zeros', spiral_order: 'Spiral Matrix Order', leaders: 'Leaders in an Array', longest_consecutive: 'Longest Consecutive Sequence',
  atoi: 'String to Integer (atoi)', pow: 'Power (x to the n)', gcd_lcm_operations: 'GCD and LCM', n_queens: 'N-Queens', subarray_sum: 'Subarray Sum Equals K',
  implement_min_stack: 'Implement Min Stack', min_max_in_a_bst: 'Min and Max in a BST', first_last_position_in_sorted: 'First and Last Position in Sorted Array',
  bellman_ford_algorithm: 'Bellman-Ford Algorithm', floyd_warshall_algorithm: 'Floyd-Warshall Algorithm',
};

export function titleFrom(stem: string): string {
  if (TITLES[stem]) return TITLES[stem];
  const words = stem.split(/[_\s-]+/).filter(Boolean);
  return words
    .map((w, i) => {
      if (/^I+V?$/.test(w)) return w;
      const l = w.toLowerCase();
      if (i > 0 && SMALL.has(l)) return l;
      return EXACT[l] ?? w[0].toUpperCase() + w.slice(1);
    })
    .join(' ');
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, ' and ').replace(/\+/g, 'p').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// compare without the extension so "sum.cpp" sorts before "sum_II.cpp"
const bare = (n: string) => n.replace(/\.\w+$/, '');
const ls = (dir: string) =>
  fs.readdirSync(path.join(REPO, dir), { withFileTypes: true }).sort((a, b) => bare(a.name).localeCompare(bare(b.name), 'en', { numeric: true }));

const headingOf = (file: string) =>
  (fs.readFileSync(path.join(REPO, file), 'utf8').match(/^#\s+(.+)$/m)?.[1] ?? '').replace(/`/g, '').trim();

export type Catalog = { modules: ModuleInfo[]; problems: Entry[]; notes: NoteEntry[] };

export function buildCatalog(): Catalog {
  const modules: ModuleInfo[] = [];
  const problems: Entry[] = [];
  const notes: NoteEntry[] = [];
  const taken = new Set<string>();

  for (const d of ls('.')) {
    const m = d.isDirectory() && d.name.match(/^Module (\d+)-(.+)$/);
    if (!m) continue;
    const slug = slugify(m[2]);
    const info: ModuleInfo = { slug, title: m[2], folder: d.name, number: m[1], sections: [] };
    modules.push(info);

    const addCpp = (dir: string, section: string) => {
      for (const f of ls(dir)) {
        if (!f.isFile() || !f.name.endsWith('.cpp')) continue;
        const [, order = '', stem] = f.name.match(/^(?:(\d+)-)?(.+)\.cpp$/)!;
        let page = slugify(stem);
        // two files may share a name (move_zeros exists twice): the later one carries its number
        if (taken.has(`${slug}/${page}`)) page += `-${order || taken.size}`;
        taken.add(`${slug}/${page}`);
        problems.push({ file: `${dir}/${f.name}`, route: `/${slug}/${page}`, module: slug, section, order, stem, title: titleFrom(stem) });
      }
    };
    const addNote = (file: string, name: string) => {
      const [, order = '', stem] = name.match(/^(?:(\d+)-)?(.+)\.md$/)!;
      const page = stem === 'README' ? 'overview' : slugify(stem);
      const heading = headingOf(file);
      notes.push({ file, route: `/${slug}/notes/${page}`, module: slug, section: 'notes', order, stem, heading, title: stem === 'README' ? 'Overview' : shortHeading(heading) });
    };

    for (const s of ls(d.name)) {
      const rel = `${d.name}/${s.name}`;
      if (s.isDirectory() && s.name === 'notes') {
        for (const f of ls(rel)) if (f.name.endsWith('.md')) addNote(`${rel}/${f.name}`, f.name);
      } else if (s.isDirectory()) {
        const title = s.name.replace(/^\d+-/, '');
        info.sections.push({ slug: slugify(title), title });
        addCpp(rel, slugify(title));
      } else if (s.name.endsWith('.md')) addNote(rel, s.name);
    }
    if (ls(d.name).some((f) => f.isFile() && f.name.endsWith('.cpp'))) {
      info.sections.push({ slug: 'all', title: 'Algorithms' });
      addCpp(d.name, 'all');
    }
  }

  for (const [folder, base] of [
    ['C++ Data Structures', 'cpp-reference'],
    ['Analysis of algorithms', 'complexity-analysis'],
  ]) {
    if (!fs.existsSync(path.join(REPO, folder))) continue;
    for (const f of ls(folder)) {
      if (!f.name.endsWith('.md')) continue;
      const stem = f.name.replace(/\.md$/, '');
      const file = `${folder}/${f.name}`;
      const heading = headingOf(file);
      const cpp = base === 'cpp-reference';
      const order = stem.match(/\d+/)?.[0] ?? '';
      const page = slugify(cpp ? stem.replace(/^\d+-CPP-|-Reference$/g, '') : stem.replace(/^Part_\d+_/, ''));
      const title = cpp ? shortHeading(heading).replace(/^C\+\+ /, '') : titleFrom(stem.replace(/^Part_\d+_/, ''));
      notes.push({ file, route: `/${base}/${page}`, module: base, section: 'notes', order, stem, heading, title });
    }
  }
  // a module's overview is what you read first
  notes.sort((a, b) => (a.module === b.module ? Number(b.stem === 'README') - Number(a.stem === 'README') : 0));
  return { modules, problems, notes };
}

const shortHeading = (h: string) => h.split(/\s+—\s+/)[0];
