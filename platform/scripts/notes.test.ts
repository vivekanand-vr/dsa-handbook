import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { parseChooser, type Branch } from '../src/lib/note-parts.ts';
import { storyKeys, storyOf } from '../src/notes/index.ts';
import type { View } from '../src/viz/core.ts';
import { VIZ } from '../src/viz/index.ts';

const root = join(import.meta.dirname, '../..');
const { notes } = JSON.parse(readFileSync(join(import.meta.dirname, '../src/generated/content.json'), 'utf8')) as { notes: { file: string; route: string; title: string }[] };
const text = (file: string) => readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');
const topics = notes.filter((n) => /^Module .*\/notes\/\d\d-/.test(n.file) && text(n.file).includes('\n## 1. '));
const overviews = notes.filter((n) => /^Module .*\/notes\/README\.md$/.test(n.file));

const size = (v: View) => (v.k === 'array' ? v.cells.length : v.k === 'list' ? v.vals.length : v.k === 'tree' || v.k === 'graph' ? v.nodes.length : v.k === 'spans' ? v.items.length : Infinity);

test('every story belongs to a note', () => {
  const routes = notes.map((n) => n.route.slice(1).replace('/notes/', '/'));
  assert.deepEqual(storyKeys.filter((k) => !routes.includes(k)), []);
});

for (const n of topics) {
  test(`pictures: ${n.route}`, () => {
    const story = storyOf(n.route);
    assert.ok(story && story.panels.length >= 3, 'needs at least three pictures');
    const source = text(n.file);
    for (const p of story.panels) {
      assert.ok(source.includes(`\n## ${p.to}. `), `section ${p.to}`);
      for (const v of p.views) {
        const max = size(v);
        const used = [...Object.keys(('tones' in v && v.k !== 'grid' && v.tones) || {}).map(Number), ...Object.values(('ptr' in v && v.ptr) || {})];
        for (const i of used) assert.ok(Number(i) >= 0 && Number(i) < max, `${p.title}: position ${i} of ${max}`);
        if (v.k === 'grid') for (const key of Object.keys(v.tones ?? {})) {
          const [r, c] = key.split(',').map(Number);
          assert.ok(c < (v.rows[r]?.length ?? 0), `${p.title}: cell ${key}`);
        }
      }
    }
    if (story.run) assert.ok(VIZ.some((v) => v.id === story.run), `animation ${story.run}`);
  });
}

for (const n of overviews) {
  test(`chooser: ${n.route}`, () => {
    const source = /^## Which[^\n]*\n[\s\S]*?^```[^\n]*\n([\s\S]*?)^```/m.exec(text(n.file))?.[1];
    if (!source) return;
    const tree = parseChooser(source);
    assert.ok(tree.length);
    let words = 0;
    const walk = (b: Branch) => {
      assert.ok(b.answer || b.kids.length, `"${b.text}" leads nowhere`);
      words += `${b.text} ${b.answer ?? ''} ${b.refs.join(' ')}`.split(/\s+/).filter(Boolean).length;
      b.kids.forEach(walk);
    };
    tree.forEach(walk);
    // nothing of the original may get lost
    assert.equal(words, source.replace(/\[(\d\d[^\]]*)\]/g, ' $1 ').replace(/\+--|->\s|^[|\s]+/gm, ' ').split(/\s+/).filter(Boolean).length);
  });
}
