import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { buildCatalog, REPO } from './catalog.ts';
import { type Block, parseBlocks, parseCosts, parseFile, splitCost, splitHelpers } from './parse.ts';

const lines = (s: string) => s.replace(/^\n/, '').split('\n');

test('lists keep nesting, wrapped lines and letters', () => {
  const [ol] = parseBlocks(lines(`
    1. First thing that
       wraps around.
    2. Loop:
         a. inner one
         b. inner two
    3. Done.`));
  assert.equal(ol.t, 'ol');
  if (ol.t !== 'ol') return;
  assert.equal(ol.items.length, 3);
  assert.deepEqual(ol.items[0], [{ t: 'p', text: 'First thing that wraps around.' }]);
  assert.equal(ol.items[1][1].t, 'ol');
});

test('code under a line ending in a colon stays verbatim', () => {
  const [ul] = parseBlocks(lines(`
    - Flip, then step:
          next = curr->next
          curr->next = prev
    - After.`));
  assert.ok(ul.t === 'ul');
  assert.deepEqual(ul.items[0][1], { t: 'pre', text: 'next = curr->next\ncurr->next = prev' });
});

test('drawings are never reflowed', () => {
  const art = '    1\n   / \\\n  2   3';
  const [b] = parseBlocks(art.split('\n'));
  assert.equal(b.t, 'pre');
});

test('complexity splits outside parentheses only', () => {
  assert.deepEqual(splitCost('Time', 'O(n - k) - one pass'), { label: 'Time', value: 'O(n - k)', why: 'one pass' });
});

test('a cost listed per version of the solution becomes one entry each', () => {
  const { costs } = parseCosts(lines(`
    Time Complexity:  O(n) for all three - each is computed once
    Space Complexity: memoization O(n) - dp array + recursion stack
                      tabulation  O(n) - dp array
                      optimized   O(1) - two variables`));
  assert.deepEqual(costs.map((c) => [c.label, c.value, c.why]), [
    ['Time', 'O(n) for all three', 'each is computed once'],
    ['Space, memoization', 'O(n)', 'dp array + recursion stack'],
    ['Space, tabulation', 'O(n)', 'dp array'],
    ['Space, optimized', 'O(1)', 'two variables'],
  ]);
});
test('helpers move out of the solution, unless they are the solution', () => {
  const code = 'int solve() {\n  return 1;\n}\n\nvoid printIt() {\n}';
  assert.match(splitHelpers(code, 'x').helpers, /^void printIt/);
  assert.equal(splitHelpers('Node* buildTree() {\n}', 'build_tree').helpers, '');
  assert.equal(splitHelpers('int buildMatrix(int n) {\n}\n\nint buildList(int n) {\n}', 'graph_representation').helpers, '');
});

// Nothing the author wrote may be lost: every word of every comment and every code line must survive.
test('no text is lost from any file', () => {
  const flat = (bs: Block[]): string =>
    bs.map((b) => (b.t === 'ul' || b.t === 'ol' ? b.items.map(flat).join(' ') : b.t === 'table' ? [b.head, ...b.rows].flat().join(' ') : b.text)).join(' ');
  const words = (s: string) => new Set(s.match(/[A-Za-z_]{3,}/g) ?? []);
  const lost: string[] = [];
  for (const p of buildCatalog().problems) {
    const raw = fs.readFileSync(path.join(REPO, p.file), 'utf8');
    const f = parseFile(raw, p.stem);
    const kept = words(
      [
        f.source ? `${f.source.site} GfG GFG ${f.source.id}` : '',
        flat(f.statement), f.examples, f.driver,
        ...f.approaches.map((a) => [a.title, a.stepsFor, flat(a.body), flat(a.steps), flat(a.notes), a.code, ...a.costs.map((c) => c.label + ' ' + c.value + ' ' + c.why)].join(' ')),
        ...f.costs.map((c) => c.label + ' ' + c.value + ' ' + c.why),
        ...f.dryRuns.map((r) => [r.title, ...r.slides.map((s) => s.title + ' ' + flat(s.blocks)), ...r.after.map((a) => a.title + ' ' + flat(a.blocks))].join(' ')),
        // fixed vocabulary that the page itself supplies
        'include using namespace std bits stdc iostream vector string DRY RUN Dry Approach Algorithm Steps Time Space Complexity Example Examples Best Average Worst case Summary table OPTIMISATION',
      ].join(' '),
    );
    const body = raw.replace(/^#include.*$/gm, '');
    const gone = [...words(body)].filter((w) => !kept.has(w));
    if (gone.length) lost.push(`${p.file}: ${gone.join(' ')}`);
  }
  assert.deepEqual(lost, []);
});

test('every page has a unique route', () => {
  const c = buildCatalog();
  const routes = [...c.problems, ...c.notes].map((e) => e.route);
  assert.equal(new Set(routes).size, routes.length);
});
