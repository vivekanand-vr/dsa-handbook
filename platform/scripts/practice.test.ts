// The pattern list behind the study guide, and the rules of the practice page.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import links from '../src/data/links.json' with { type: 'json' };
import { PATTERNS } from '../src/data/patterns.ts';
import { QUESTIONS } from '../src/data/quiz.ts';
import { STAGES } from '../src/data/roadmap.ts';
import { annotate, comesBack, type Entry, history, type Item, lastNote, levelFor, type Level, milestones, mistakes, NOTE_LENGTH, nextQuestion, parseSave, pickSet, points, rankOf, record, type Save, startOf, stepsOf, streak } from '../src/lib/practice.ts';
import { addDays } from '../src/lib/progress.ts';
import { buildCatalog } from './catalog.ts';

const catalog = buildCatalog();
const url = links as Record<string, string>;
const all = PATTERNS.flatMap((p) => p.problems.split(' ').map((x) => {
  const m = /^([~=]?)([\w/-]+):([emh])$/.exec(x);
  assert.ok(m, `${p.id}: cannot read "${x}"`);
  return { off: m[1] === '~', named: m[1] === '=', id: m[2].includes('/') ? m[2] : `${p.topic}/${m[2]}`, level: ({ e: 'Easy', m: 'Medium', h: 'Hard' } as Record<string, Level>)[m[3]], pattern: p.id };
}));
const items: Item[] = all.filter((x) => !x.off).map((x) => ({ ...x, title: x.id, link: url[x.id], site: '' }));
const ids = PATTERNS.map((p) => p.id);

test('every problem has exactly one pattern', () => {
  const pages = catalog.problems.map((p) => p.route.slice(1));
  assert.deepEqual(pages.filter((id) => !all.some((x) => x.id === id)), [], 'add these to src/data/patterns.ts');
  assert.deepEqual(all.filter((x) => !pages.includes(x.id)).map((x) => x.id), [], 'no such problem');
  assert.equal(new Set(all.map((x) => x.id)).size, all.length, 'listed twice');
});

test('problems in sets have a link, and no two share one', () => {
  assert.deepEqual(items.filter((i) => !i.link).map((i) => i.id), []);
  assert.deepEqual(items.filter((i, n) => items.findIndex((o) => o.link === i.link) !== n).map((i) => i.id), [], 'mark one of them with ~');
});

test('patterns point at real notes, topics and neighbours', () => {
  assert.equal(new Set(ids).size, ids.length);
  for (const p of PATTERNS) {
    assert.equal(new Set(p.near).size, 3, p.id);
    for (const n of p.near) assert.ok(ids.includes(n) && n !== p.id, `${p.id}: near ${n}`);
    assert.ok(items.some((i) => i.pattern === p.id), `${p.id} has no problem`);
    if (!p.note) continue;
    const [slug, no] = p.note.split('#');
    const note = catalog.notes.find((n) => n.route === `/${p.topic}/notes/${slug}`);
    assert.ok(note, `${p.id}: note ${slug}`);
    assert.ok(readFileSync(join(import.meta.dirname, '../..', note.file), 'utf8').includes(`\n## ${no}. `), `${p.id}: section ${no}`);
  }
});

test('the roadmap has every topic once', () => {
  assert.deepEqual(STAGES.flatMap((s) => s.topics).sort(), catalog.modules.map((m) => m.slug).sort());
  assert.deepEqual([...new Set(PATTERNS.map((p) => p.topic))].sort(), catalog.modules.map((m) => m.slug).sort());
});

test('hints and questions do not give the pattern away', () => {
  const words = ['sliding window', 'two pointers', 'binary search on', 'monotonic', 'kadane', 'knapsack', 'backtrack', 'topological', 'trie', 'greedy', 'dynamic programming', 'prefix sum', 'disjoint', 'heap'];
  for (const q of QUESTIONS) assert.ok(ids.includes(q.pattern), q.pattern);
  for (const s of [...QUESTIONS.map((q) => q.q), ...PATTERNS.map((p) => p.clue)]) for (const w of words) assert.ok(!new RegExp(`\\b${w}`, 'i').test(s), `"${s}" says ${w}`);
});

const today = '2026-12-31';
const no: Entry[] = [];
const wish = { patterns: ids, levels: ['Easy', 'Medium', 'Hard'] as Level[], count: 5, today };
/** repeatable random numbers */
const seeded = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const e = (id: string, day: string, result: Entry['result'] = 'alone', kind: Entry['kind'] = 'focus'): Entry => ({ id, day, result, kind });

test('a focus set stays with a few patterns and goes from easy to hard', () => {
  const set = pickSet(items, no, { ...wish, kind: 'focus' });
  assert.equal(set.length, 5);
  assert.ok(new Set(set.map((i) => i.pattern)).size <= 2);
  assert.deepEqual(set, [...set].sort((a, b) => items.indexOf(a) - items.indexOf(b)));
  const one = pickSet(items, no, { ...wish, kind: 'focus', patterns: ['bs-answers'] });
  assert.equal(one.length, 5);
  assert.equal(one[0].id, 'binary-search/sqrt');
  assert.equal(pickSet(items, no, { ...wish, kind: 'focus', patterns: ['kadane'] }).length, 2, 'a small pattern gives a small set');
});

test('sets never repeat a problem or include one that is not due', () => {
  for (let s = 1; s <= 200; s++) {
    const log = items.filter((_, i) => i % 3 === s % 3).map((i) => e(i.id, addDays(today, -(s % 9))));
    for (const kind of ['focus', 'mixed', 'contest', 'review'] as const) {
      const set = pickSet(items, log, { ...wish, kind, count: 3 + (s % 10), rand: seeded(s) });
      assert.equal(new Set(set.map((i) => i.id)).size, set.length);
      const by = history(log);
      for (const i of set) assert.ok(!by.has(i.id) || comesBack(by.get(i.id)!) <= today, `${kind}: ${i.id} is not due`);
      if (kind !== 'review') assert.equal(set.length, kind === 'contest' ? 4 : 3 + (s % 10));
    }
  }
});

test('a mixed set covers many patterns, a contest has the promised levels', () => {
  for (let s = 1; s <= 100; s++) {
    assert.equal(new Set(pickSet(items, no, { ...wish, kind: 'mixed', count: 8, rand: seeded(s) }).map((i) => i.pattern)).size, 8);
    const c = pickSet(items, no, { ...wish, kind: 'contest', rand: seeded(s) });
    assert.deepEqual(c.map((i) => i.level), ['Easy', 'Medium', 'Medium', 'Hard']);
    assert.equal(new Set(c.map((i) => i.pattern)).size, 4);
  }
});

test('a hidden pattern is not given away by a title', () => {
  for (let s = 1; s <= 200; s++) for (const kind of ['mixed', 'contest'] as const) {
    const log = items.filter((i) => i.named).map((i) => e(i.id, '2026-01-01'));
    assert.ok(pickSet(items, s % 2 ? log : no, { ...wish, kind, count: 12, rand: seeded(s) }).every((i) => !i.named));
  }
  const p = [{ id: 'a', level: 'Easy' as Level, named: true }];
  assert.equal(rankOf(p, history([e('a', '2026-01-01'), e('a', '2026-01-09')])), 3, 'nothing to recognise in such a pattern');
});

test('levels and skipped problems are respected', () => {
  const set = pickSet(items, no, { ...wish, kind: 'mixed', count: 12, levels: ['Hard'], skip: new Set(['tries/longest-string-with-all-prefixes']), rand: seeded(5) });
  assert.ok(set.every((i) => i.level === 'Hard' && i.id !== 'tries/longest-string-with-all-prefixes'));
  assert.deepEqual(pickSet(items, no, { ...wish, kind: 'review' }), []);
});

test('problems return sooner when they needed help', () => {
  assert.equal(comesBack([e('a', '2026-01-01', 'solution')]), '2026-01-02');
  assert.equal(comesBack([e('a', '2026-01-01', 'hint')]), '2026-01-04');
  assert.equal(comesBack([e('a', '2026-01-01')]), '2026-01-06');
  assert.equal(comesBack([e('a', '2026-01-01'), e('a', '2026-01-06')]), '2026-01-16');
  assert.equal(comesBack([e('a', '2026-01-01'), e('a', '2026-01-06', 'solution'), e('a', '2026-01-07')]), '2026-01-12', 'the gaps start over');
});

test('ranks ask for range, a comeback and a hidden pattern', () => {
  const p = [{ id: 'a', level: 'Easy' }, { id: 'b', level: 'Easy' }, { id: 'c', level: 'Easy' }, { id: 'd', level: 'Medium' }] as { id: string; level: Level }[];
  const rank = (...log: Entry[]) => rankOf(p, history(log));
  const d = '2026-01-01';
  assert.equal(rank(), 0);
  assert.equal(rank(e('a', d, 'solution')), 1);
  assert.equal(rank(e('a', d), e('b', d), e('c', d)), 1, 'no medium one yet');
  const solid = [e('a', d), e('b', d), e('d', d)];
  assert.equal(rank(...solid), 2);
  assert.equal(rank(...solid, e('a', '2026-01-06', 'alone', 'review')), 2, 'five days are too soon');
  assert.equal(rank(...solid, e('a', '2026-01-08', 'alone', 'focus')), 2, 'the pattern was known');
  assert.equal(rank(...solid, e('a', '2026-01-08', 'alone', 'review')), 3);
  assert.equal(rankOf([p[0]], history([e('a', d)])), 2, 'a pattern with one problem needs one');
  assert.equal(stepsOf(p, history(solid)).alone, 3);
});

test('every pattern can be mastered', () => {
  for (const id of ids) {
    const mine = items.filter((i) => i.pattern === id);
    const log = mine.flatMap((i) => [e(i.id, '2026-01-01'), e(i.id, '2026-01-10', 'alone', 'mixed')]);
    assert.equal(rankOf(mine, history(log)), 3, id);
  }
});

const save = (log: Entry[], set: Save['set'] = null): Save => ({ log, set, quiz: {} });
test('points pay for solving alone and for coming back, not for repeating', () => {
  const p = (...log: Entry[]) => points(save(log), () => 'Medium');
  assert.equal(p(e('a', '2026-01-01')), 20);
  assert.equal(p(e('a', '2026-01-01', 'hint')), 10);
  assert.equal(p(e('a', '2026-01-01', 'solution')), 5);
  assert.equal(p(e('a', '2026-01-01'), e('a', '2026-01-02')), 20);
  assert.equal(p(e('a', '2026-01-01'), e('a', '2026-01-08')), 60);
  for (let l = 1; l < 40; l++) {
    assert.equal(levelFor(startOf(l)), l);
    assert.equal(levelFor(startOf(l + 1) - 1), l);
  }
});

test('days in a row', () => {
  assert.equal(streak([], today), 0);
  assert.equal(streak([e('a', '2026-12-30'), e('b', '2026-12-29')], today), 2, 'today is still open');
  assert.equal(streak([e('a', '2026-12-29')], today), 0);
});

test('a result can be corrected without counting twice', () => {
  const s = save([], { kind: 'mixed', ids: ['a', 'b'], hints: {}, results: {}, start: 0 });
  const one = record(s, 'a', 'alone', today);
  const two = record(one, 'a', 'hint', addDays(today, 1));
  assert.deepEqual(two.log, [e('a', today, 'hint', 'mixed')]);
  assert.deepEqual(two.set!.results, { a: 'hint' });
});

test('damaged saved data is skipped', () => {
  for (const bad of [null, '', 'oops', '[]', '3', 'null', '{"log":5,"set":[],"quiz":3}']) assert.deepEqual(parseSave(bad), { log: [], set: null, quiz: {} });
  const s = parseSave(JSON.stringify({ log: [e('a', today), { id: 'b' }], set: { kind: 'focus', ids: ['a', 'gone'], hints: { a: 9 }, results: { gone: 'alone' } }, quiz: { x: { right: 1, wrong: 0, day: today }, y: 4 } }), (id) => id === 'a');
  assert.deepEqual(s.log, [e('a', today)]);
  assert.deepEqual(s.set, { kind: 'focus', ids: ['a'], hints: {}, results: {}, start: 0 });
  assert.deepEqual(Object.keys(s.quiz), ['x']);
});

test('notes on mistakes stay with their result and survive saving', () => {
  const set: Save['set'] = { kind: 'review', ids: ['a', 'b'], hints: {}, results: {}, start: 0 };
  let s = save([e('a', '2026-12-01', 'solution'), e('b', '2026-12-02', 'hint')], set);
  s = annotate(s, 'a', '2026-12-01', 'forgot the empty case');
  s = annotate(record(s, 'a', 'hint', today), 'a', today, 'x'.repeat(NOTE_LENGTH + 50));
  assert.equal(s.log.length, 3);
  assert.equal(s.log[0].note, 'forgot the empty case');
  assert.equal(lastNote(s.log.filter((x) => x.id === 'a'))!.note!.length, NOTE_LENGTH);
  assert.equal(record(s, 'a', 'solution', today).log[2].note, s.log[2].note, 'correcting the result keeps the note');
  assert.deepEqual(parseSave(JSON.stringify(s)).log, s.log);
  assert.ok(!('note' in annotate(s, 'a', today, '  ').log[2]), 'blank text removes it');
  assert.equal(annotate(s, 'nobody', today, 'x'), s);
  const p = mistakes(annotate(s, 'b', '2026-12-02', 'off by one').log, (id) => ({ a: 'P', b: 'Q' })[id]);
  assert.deepEqual(p.map((x) => [x.pattern, ...x.notes.map((n) => n.day)]), [['P', today, '2026-12-01'], ['Q', '2026-12-02']]);
  assert.deepEqual(parseSave(JSON.stringify({ log: [{ ...e('a', today), note: 5 }, { ...e('a', today), note: ' ' }] })).log, [e('a', today), e('a', today)]);
});

test('the quiz asks what was missed more often, and never twice in a row', () => {
  const quiz = { a: { right: 5, wrong: 0, day: today }, b: { right: 0, wrong: 4, day: today } };
  const rand = seeded(7);
  const seen = { a: 0, b: 0, c: 0 } as Record<string, number>;
  let last: string | null = null;
  for (let i = 0; i < 3000; i++) {
    const next = nextQuestion(['a', 'b', 'c'], quiz, last, rand);
    assert.notEqual(next, last);
    seen[(last = next)]++;
  }
  assert.ok(seen.b > seen.a * 2 && seen.c > seen.a);
});

test('milestones', () => {
  const reached = (log: Entry[]) => milestones(save(log), [], () => 'Hard').filter((m) => m.done).map((m) => m.title);
  assert.deepEqual(reached([]), []);
  assert.deepEqual(reached([e('a', '2026-01-01', 'solution')]), []);
  assert.deepEqual(reached([e('a', '2026-01-01', 'solution'), e('a', '2026-01-02')]), ['First one', 'Hard one', 'Honest log']);
});
