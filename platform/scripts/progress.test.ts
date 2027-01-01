// The tracker's review dates, its saved data, and the links to solve each problem.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import links from '../src/data/links.json' with { type: 'json' };
import { EXTRA } from '../src/data/roadmap.ts';
import sde from '../src/data/sde-sheet.json' with { type: 'json' };
import { addDays, dayOf, daysBetween, dueDay, forget, isDue, keyFor, parseProgress, type Progress, solve } from '../src/lib/progress.ts';
import { buildCatalog } from './catalog.ts';

test('the gap doubles with every solve, up to 160 days', () => {
  let p: Progress = {};
  let day = '2026-12-26';
  for (const gap of [5, 10, 20, 40, 80, 160, 160, 160]) {
    p = solve(p, 'a', day);
    assert.equal(isDue(p.a, day), false);
    assert.equal(isDue(p.a, addDays(day, gap - 1)), false);
    assert.equal(dueDay(p.a), addDays(day, gap));
    day = addDays(day, gap);
    assert.equal(isDue(p.a, day), true);
    assert.equal(isDue(p.a, addDays(day, 90)), true, 'a missed review stays due');
  }
});

test('a late solve counts from that day, twice in a day counts once, and a fresh start begins at 5 days', () => {
  let p = solve({}, 'a', '2026-02-20');
  p = solve(p, 'a', '2026-03-10');
  assert.equal(dueDay(p.a), '2026-03-20');
  assert.equal(solve(p, 'a', '2026-03-10'), p);
  assert.equal(dueDay(solve(forget(p, ['a']), 'a', '2026-03-10').a), '2026-03-15');
});

test('days are calendar days', () => {
  assert.equal(dayOf(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(addDays('2028-02-27', 5), '2028-03-03');
  assert.equal(daysBetween('2026-12-30', '2027-01-02'), 3);
});

test('a reset removes only what it names', () => {
  const p = { 'arrays/a': ['2026-01-01'], 'arrays/b': ['2026-01-01'], 'heaps/c': ['2026-01-01'] };
  assert.deepEqual(forget(p, ['arrays/a', 'arrays/b']), { 'heaps/c': ['2026-01-01'] });
  assert.deepEqual(forget(p, Object.keys(p)), {});
});

test('damaged saved data is skipped', () => {
  for (const bad of [null, '', 'oops', '[]', '3', 'null']) assert.deepEqual(parseProgress(bad), {});
  assert.deepEqual(parseProgress('{"a":["2026-01-02","2026-01-01",7,"x","2026-99-99"],"b":[],"c":5}'), { a: ['2026-01-01', '2026-01-02'] });
});

test('each sheet has its own progress, and the A2Z sheet keeps what was saved before', () => {
  assert.equal(keyFor('a2z'), 'dsa-progress');
  assert.notEqual(keyFor('sde'), keyFor('a2z'));
});

test('the SDE sheet is complete and points at real pages', () => {
  const pages = new Set(buildCatalog().problems.map((p) => p.route.slice(1)));
  const rows = sde.topics.flatMap((t) => t.sections.flatMap((s) => s.problems)) as { id: string; title: string; page?: string; link: string; level: string }[];
  assert.equal(rows.length, 190);
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length, 'ids are unique');
  assert.equal(new Set(sde.topics.map((t) => t.title)).size, sde.topics.length, 'topics are unique');
  for (const r of rows) {
    if (r.page) assert.ok(pages.has(r.page), `${r.title}: no page ${r.page}`);
    assert.match(r.link, /^https:\/\/((www\.)?(geeksforgeeks|takeuforward|spoj)\.(org|com)|leetcode\.com|www\.interviewbit\.com)\/\S+$/, r.title);
    assert.ok(['Easy', 'Medium', 'Hard'].includes(r.level), r.title);
  }
  for (const id of sde.notInA2Z) assert.ok(pages.has(id) && rows.some((r) => r.page === id), `${id} is in no tracker`);
});

test('every problem links to LeetCode or GeeksforGeeks, contest topics also to CSES or SPOJ', () => {
  // neither site has these two
  const without = ['bit-manipulation/maximising-xor', 'heaps/convert-min-heap-to-max-heap'];
  const ids = buildCatalog().problems.map((p) => p.route.slice(1));
  const table: Record<string, string> = links;
  assert.deepEqual(ids.filter((id) => !table[id]), without, 'add the missing links to src/data/links.json');
  assert.deepEqual(Object.keys(table).filter((id) => !ids.includes(id)), [], 'links for pages that do not exist');
  const contest = /^https:\/\/(cses\.fi\/problemset\/task\/\d+|www\.spoj\.com\/problems\/[A-Z0-9]+\/)$/;
  for (const [id, u] of Object.entries(table)) if (!EXTRA.includes(id.split('/')[0]) || !contest.test(u)) assert.match(u, /^https:\/\/(leetcode\.com\/problems\/[a-z0-9-]+\/|www\.geeksforgeeks\.org\/problems\/[a-z0-9-]+\/1)$/);
});
