// The rules of the practice page: which problems come next, what a result is worth, and when a pattern counts as mastered.
// Pure functions; components/Practice.tsx and Quiz.tsx connect them to the page.
import { addDays, daysBetween, gapAfter } from './progress.ts';

export type Level = 'Easy' | 'Medium' | 'Hard';
export type Item = { id: string; title: string; level: Level; pattern: string; link: string; site: string; named?: boolean };
/** What counts for a rank. `named` marks a title that gives the pattern away. */
export type Counted = Pick<Item, 'id' | 'level' | 'named'>;
export type Result = 'alone' | 'hint' | 'solution';
export type Kind = 'focus' | 'mixed' | 'contest' | 'review';
/** `note` is the learner's own line on what they missed. */
export type Entry = { id: string; day: string; result: Result; kind: Kind; note?: string };
export type SetState = { kind: Kind; ids: string[]; hints: Record<string, number>; results: Record<string, Result>; start: number; end?: number };
export type Save = { log: Entry[]; set: SetState | null; quiz: Record<string, { right: number; wrong: number; day: string }> };

export const KEY = 'dsa-practice';
export const CONTEST_MINUTES = 100;
export const RANKS = ['New', 'Started', 'Solid', 'Mastered'] as const;
/** Days between two solves before the second one proves that something was remembered. */
export const COMEBACK = 7;
export const NOTE_LENGTH = 300;
const LEVELS: Level[] = ['Easy', 'Medium', 'Hard'];
const RESULTS: Result[] = ['alone', 'hint', 'solution'];
const KINDS: Kind[] = ['focus', 'mixed', 'contest', 'review'];
/** Kinds in which the pattern stays hidden, so solving also means recognising. */
export const HIDDEN: Kind[] = ['mixed', 'contest', 'review'];

const isObject = (x: unknown): x is Record<string, any> => !!x && typeof x === 'object' && !Array.isArray(x);
const isDay = (d: unknown): d is string => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d));

/** Reads saved text. Damaged parts are left out, and problems that no longer exist disappear from the set. */
export function parseSave(text: string | null, known: (id: string) => boolean = () => true): Save {
  let raw: unknown;
  try {
    raw = JSON.parse(text ?? '{}');
  } catch {
    raw = {};
  }
  const o = isObject(raw) ? raw : {};
  const log = (Array.isArray(o.log) ? o.log : []).filter((e: any): e is Entry => isObject(e) && typeof e.id === 'string' && isDay(e.day) && RESULTS.includes(e.result) && KINDS.includes(e.kind))
    .map(({ note, ...e }) => (typeof note === 'string' && note.trim() ? { ...e, note: note.slice(0, NOTE_LENGTH) } : e));
  let set: SetState | null = null;
  if (isObject(o.set) && KINDS.includes(o.set.kind) && Array.isArray(o.set.ids)) {
    const ids = o.set.ids.filter((id: unknown) => typeof id === 'string' && known(id));
    const keep = <T,>(from: unknown, ok: (v: any) => v is T) => Object.fromEntries(Object.entries(isObject(from) ? from : {}).filter(([id, v]) => ids.includes(id) && ok(v))) as Record<string, T>;
    if (ids.length)
      set = {
        kind: o.set.kind, ids, start: Number(o.set.start) || 0, ...(Number(o.set.end) ? { end: Number(o.set.end) } : {}),
        hints: keep(o.set.hints, (v): v is number => [1, 2, 3].includes(v)),
        results: keep(o.set.results, (v): v is Result => RESULTS.includes(v)),
      };
  }
  const quiz = Object.fromEntries(Object.entries(isObject(o.quiz) ? o.quiz : {}).filter(([, q]) => isObject(q) && q.right >= 0 && q.wrong >= 0 && isDay(q.day))) as Save['quiz'];
  return { log, set, quiz };
}

export function history(log: Entry[]) {
  const by = new Map<string, Entry[]>();
  for (const e of log) by.set(e.id, [...(by.get(e.id) ?? []), e]);
  return by;
}

/** When a problem should come back: tomorrow after reading the solution, in 3 days after a hint, then 5, 10, 20 … days. */
export function comesBack(entries: Entry[]) {
  const last = entries.at(-1)!;
  if (last.result === 'solution') return addDays(last.day, 1);
  if (last.result === 'hint') return addDays(last.day, 3);
  let alone = 0;
  for (let i = entries.length - 1; i >= 0 && entries[i].result === 'alone'; i--) alone++;
  return addDays(last.day, gapAfter(alone));
}

export type Rank = 0 | 1 | 2 | 3;
export type Steps = { need: number; alone: number; needMedium: boolean; medium: boolean; comeback: boolean; needMixed: boolean; mixed: boolean };
/** What has been shown for one pattern. */
export function stepsOf(problems: Counted[], by: Map<string, Entry[]>): Steps {
  const solved = problems.map((p) => ({ ...p, days: (by.get(p.id) ?? []).filter((e) => e.result === 'alone') })).filter((p) => p.days.length);
  return {
    need: Math.min(3, problems.length),
    alone: solved.length,
    needMedium: problems.some((p) => p.level !== 'Easy'),
    medium: solved.some((p) => p.level !== 'Easy'),
    comeback: solved.some((p) => daysBetween(p.days[0].day, p.days.at(-1)!.day) >= COMEBACK),
    needMixed: problems.some((p) => !p.named),
    mixed: solved.some((p) => !p.named && p.days.some((e) => HIDDEN.includes(e.kind))),
  };
}
/** Solid: three solved alone, one of them at least medium. Mastered: also one solved again after a week, and one without knowing the pattern. */
export function rankOf(problems: Counted[], by: Map<string, Entry[]>): Rank {
  if (!problems.some((p) => by.has(p.id))) return 0;
  const s = stepsOf(problems, by);
  if (s.alone < s.need || (s.needMedium && !s.medium)) return 1;
  return s.comeback && (s.mixed || !s.needMixed) ? 3 : 2;
}

const WORTH: Record<Level, number> = { Easy: 10, Medium: 20, Hard: 40 };
/** Points for one entry, given the earlier ones for the same problem. */
export function worth(level: Level, e: Entry, earlier: Entry[]): number {
  const last = earlier.at(-1);
  const gap = last ? daysBetween(last.day, e.day) : Infinity;
  if (last?.result === 'alone' && gap < 5) return 0; // solving it again right away shows nothing new
  if (e.result === 'solution') return gap === 0 ? 0 : 5;
  const base = e.result === 'alone' ? WORTH[level] : WORTH[level] / 2;
  return last && gap >= COMEBACK && e.result === 'alone' ? base * 2 : base;
}
export function points(save: Save, levelOf: (id: string) => Level | undefined): number {
  let sum = 0;
  for (const [id, entries] of history(save.log)) {
    const level = levelOf(id);
    if (level) entries.forEach((e, i) => (sum += worth(level, e, entries.slice(0, i))));
  }
  return sum + Object.values(save.quiz).reduce((n, q) => n + Math.min(q.right, 5) * 2, 0);
}
/** Level n starts at 50 · n · (n − 1) points: 0, 100, 300, 600, 1000 … */
export const startOf = (level: number) => 50 * level * (level - 1);
export const levelFor = (p: number) => Math.floor((1 + Math.sqrt(1 + (4 * p) / 50)) / 2);

/** Days in a row with at least one problem. Today may still be open. */
export function streak(log: Entry[], today: string): number {
  const days = new Set(log.map((e) => e.day));
  let day = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export type Wish = { kind: Kind; patterns: string[]; levels: Level[]; count: number; today: string; skip?: Set<string>; rand?: () => number };

const shuffle = <T,>(a: T[], rand: () => number) => {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export const dueItems = (items: Item[], log: Entry[], today: string) => {
  const by = history(log);
  return items.filter((i) => by.has(i.id) && comesBack(by.get(i.id)!) <= today).sort((a, b) => comesBack(by.get(a.id)!).localeCompare(comesBack(by.get(b.id)!)));
};

/** Chooses a set. `items` must be in learning order. Problems that were tried and are not due yet are never repeated. */
export function pickSet(items: Item[], log: Entry[], wish: Wish): Item[] {
  const rand = wish.rand ?? Math.random;
  const by = history(log);
  // where the pattern is hidden, the title must not tell it
  const mine = items.filter((i) => wish.patterns.includes(i.pattern) && !(i.named && (wish.kind === 'mixed' || wish.kind === 'contest')));
  const due = dueItems(mine, log, wish.today);
  if (wish.kind === 'review') return due.slice(0, wish.count);

  const fresh = mine.filter((i) => !by.has(i.id) && !wish.skip?.has(i.id));
  const order = [...new Set(mine.map((i) => i.pattern))];
  const rank = new Map(order.map((p) => [p, rankOf(items.filter((i) => i.pattern === p), by)]));

  if (wish.kind === 'contest') {
    // one easy, two medium, one hard, each from another pattern if there are enough
    const out: Item[] = [];
    for (const want of ['Easy', 'Medium', 'Medium', 'Hard'] as Level[]) {
      const left = [...fresh, ...due].filter((i) => !out.includes(i));
      const far = (i: Item) => Math.abs(LEVELS.indexOf(i.level) - LEVELS.indexOf(want)) * 2 + (out.some((o) => o.pattern === i.pattern) ? 1 : 0);
      const best = Math.min(...left.map(far));
      const choice = left.filter((i) => far(i) === best);
      if (choice.length) out.push(choice[Math.floor(rand() * choice.length)]);
    }
    return out;
  }

  const okLevel = (i: Item) => wish.levels.includes(i.level);
  const left = fresh.filter(okLevel);
  const back = due.filter(okLevel);

  if (wish.kind === 'focus') {
    // a few patterns at a time, easy to hard, with up to a third for problems that are due
    const out = back.slice(0, Math.floor(wish.count / 3));
    const open = order.filter((p) => left.some((i) => i.pattern === p));
    const target = [...open.filter((p) => rank.get(p)! < 2), ...open.filter((p) => rank.get(p)! >= 2)];
    let wide = Math.max(1, Math.ceil(wish.count / 4));
    while (out.length < wish.count && wide <= target.length + wish.count) {
      const now = target.slice(0, wide);
      const next = now.map((p) => left.find((i) => i.pattern === p && !out.includes(i))).filter((i) => !!i);
      if (!next.length) {
        if (wide >= target.length) break;
        wide++;
        continue;
      }
      out.push(...next.slice(0, wish.count - out.length));
    }
    if (out.length < wish.count) out.push(...back.filter((i) => !out.includes(i)).slice(0, wish.count - out.length));
    return out.sort((a, b) => items.indexOf(a) - items.indexOf(b));
  }

  // mixed: up to half are due, the rest comes from random patterns, mostly from those being learned
  const out = back.slice(0, Math.floor(wish.count / 2));
  while (out.length < wish.count) {
    const pools = order.map((p) => ({ p, next: left.filter((i) => i.pattern === p && !out.includes(i)).slice(0, 3) })).filter((x) => x.next.length);
    if (!pools.length) break;
    const least = Math.min(...pools.map((x) => out.filter((i) => i.pattern === x.p).length));
    const fair = pools.filter((x) => out.filter((i) => i.pattern === x.p).length === least);
    const weight = (p: string) => [1, 4, 4, 2][rank.get(p)!];
    let at = rand() * fair.reduce((n, x) => n + weight(x.p), 0);
    const hit = fair.find((x) => (at -= weight(x.p)) < 0) ?? fair[0];
    out.push(hit.next[Math.floor(rand() * hit.next.length)]);
  }
  if (out.length < wish.count) out.push(...back.filter((i) => !out.includes(i)).slice(0, wish.count - out.length));
  return shuffle(out, rand);
}

/** Records a result, or corrects the one already given in this set. */
export function record(save: Save, id: string, result: Result, today: string): Save {
  const set = save.set!;
  const log = [...save.log];
  if (set.results[id]) {
    const at = log.findLastIndex((e) => e.id === id);
    if (at >= 0) log[at] = { ...log[at], result };
  } else log.push({ id, day: today, result, kind: set.kind });
  return { ...save, log, set: { ...set, results: { ...set.results, [id]: result } } };
}

/** Writes, changes or (with blank text) removes the note of the entry for `id` on `day`. */
export function annotate(save: Save, id: string, day: string, text: string): Save {
  const at = save.log.findLastIndex((e) => e.id === id && e.day === day);
  if (at < 0) return save;
  const { note: _, ...entry } = save.log[at];
  const log = [...save.log];
  log[at] = text.trim() ? { ...entry, note: text.slice(0, NOTE_LENGTH) } : entry;
  return { ...save, log };
}
/** The latest note on a problem. */
export const lastNote = (entries: Entry[] = []) => entries.findLast((e) => e.note);
/** All notes, newest first, under the pattern they belong to. Patterns with the most notes come first. */
export function mistakes(log: Entry[], patternOf: (id: string) => string | undefined): { pattern: string; notes: Entry[] }[] {
  const by = new Map<string, Entry[]>();
  for (const e of log.toReversed()) {
    const p = e.note && patternOf(e.id);
    if (p) by.set(p, [...(by.get(p) ?? []), e]);
  }
  return [...by].map(([pattern, notes]) => ({ pattern, notes: notes.sort((a, b) => b.day.localeCompare(a.day)) })).sort((a, b) => b.notes.length - a.notes.length);
}

/** The next quiz question: never answered or often missed ones come first, and never the same twice in a row. */
export function nextQuestion(ids: string[], quiz: Save['quiz'], last: string | null, rand: () => number = Math.random): string {
  const pool = ids.filter((id) => id !== last);
  const weight = (id: string) => {
    const q = quiz[id];
    return !q ? 4 : Math.max(0.5, 2 + 2 * q.wrong - q.right);
  };
  let at = rand() * pool.reduce((n, id) => n + weight(id), 0);
  return pool.find((id) => (at -= weight(id)) < 0) ?? pool[0];
}

export type Milestone = { title: string; text: string; done: boolean };
export function milestones(save: Save, ranks: { topic: string; rank: Rank }[], levelOf: (id: string) => Level | undefined): Milestone[] {
  const alone = save.log.filter((e) => e.result === 'alone');
  const by = [...history(alone).values()];
  const topics = [...new Set(ranks.map((r) => r.topic))];
  const right = Object.values(save.quiz).filter((q) => q.right > 0).length;
  return [
    { title: 'First one', text: 'Solve a problem without help', done: alone.length > 0 },
    { title: 'It stayed', text: 'Solve a problem again a week or more later', done: by.some((d) => daysBetween(d[0].day, d.at(-1)!.day) >= COMEBACK) },
    { title: 'No label needed', text: 'Solve 10 problems whose pattern was hidden', done: new Set(alone.filter((e) => HIDDEN.includes(e.kind)).map((e) => e.id)).size >= 10 },
    { title: 'Hard one', text: 'Solve a hard problem without help', done: alone.some((e) => levelOf(e.id) === 'Hard') },
    { title: 'Good eye', text: 'Name the pattern of 30 different quiz questions', done: right >= 30 },
    { title: 'Whole topic', text: 'Bring every pattern of a topic to Solid', done: topics.some((t) => ranks.filter((r) => r.topic === t).every((r) => r.rank >= 2)) },
    { title: 'Mastery', text: 'Master 10 patterns', done: ranks.filter((r) => r.rank === 3).length >= 10 },
    { title: 'Honest log', text: 'Read a solution, then solve that problem alone later', done: save.log.some((e, i) => e.result === 'solution' && save.log.slice(i).some((x) => x.id === e.id && x.result === 'alone')) },
  ];
}
