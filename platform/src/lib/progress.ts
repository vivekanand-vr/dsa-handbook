// What is solved and when it comes back. Pure functions; tracker.ts connects them to the page.
export const FIRST_GAP = 5;
export const LONGEST_GAP = 160;

/** Days until the next review: 5 after the first solve, then double each time, up to the longest gap. */
export const gapAfter = (solves: number) => Math.min(FIRST_GAP * 2 ** (solves - 1), LONGEST_GAP);

/** Where a sheet's progress is saved. The A2Z sheet was the only one at first, so it keeps the plain key. */
export const keyFor = (sheet: string) => (sheet === 'a2z' ? 'dsa-progress' : `dsa-progress-${sheet}`);

/** Row id ("arrays/two-sum") to the days it was solved on, oldest first. One of these is kept for each sheet. */
export type Progress = Record<string, string[]>;

const DAY = /^\d{4}-\d\d-\d\d$/;

/** The reader's own calendar day, so a problem is due from midnight and not from the hour it was solved. */
export const dayOf = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const utc = (day: string) => Date.parse(`${day}T00:00:00Z`);
export const addDays = (day: string, n: number) => new Date(utc(day) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 864e5);

/** Reads saved text. Anything damaged is left out instead of breaking the page. */
export function parseProgress(text: string | null): Progress {
  let raw: unknown;
  try {
    raw = JSON.parse(text ?? '{}');
  } catch {
    return {};
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const good = (d: unknown): d is string => typeof d === 'string' && DAY.test(d) && !Number.isNaN(utc(d));
  return Object.fromEntries(
    Object.entries(raw).flatMap(([id, days]) => {
      const list = Array.isArray(days) ? days.filter(good).sort() : [];
      return list.length ? [[id, list]] : [];
    }),
  );
}

/** Solving twice on one day counts once. */
export const solve = (p: Progress, id: string, today: string): Progress => (p[id]?.at(-1) === today ? p : { ...p, [id]: [...(p[id] ?? []), today] });

export const forget = (p: Progress, ids: string[]): Progress => {
  const gone = new Set(ids);
  return Object.fromEntries(Object.entries(p).filter(([id]) => !gone.has(id)));
};

export const dueDay = (days: string[]) => addDays(days.at(-1)!, gapAfter(days.length));
export const isDue = (days: string[] | undefined, today: string) => !!days?.length && dueDay(days) <= today;
