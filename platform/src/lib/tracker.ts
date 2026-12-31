// Checkboxes, counts and the review list. Progress lives in this browser's localStorage, apart for each sheet.
import { dayOf, daysBetween, dueDay, forget, isDue, keyFor, parseProgress, type Progress, solve } from './progress.ts';

const all = <T extends HTMLElement>(q: string, from: ParentNode = document) => [...from.querySelectorAll<T>(q)];
const load = (sheet: string) => parseProgress(localStorage.getItem(keyFor(sheet)));
const topicKey = (sheet: string) => keyFor(sheet).replace('progress', 'topic'); // the topic worked on last
const show = (day: string) => new Date(`${day}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const rows = all('[data-track]');
const idOf = (row: HTMLElement) => row.dataset.track!;
const sheetOf = (el: HTMLElement) => el.dataset.sheet!;
// a problem page has a checkbox for every sheet the problem is in; a tracker page is about one sheet
const SHEET_IDS = document.body.dataset.sheets!.split(' ');
const lists = { due: document.querySelector('[data-list="due"]'), later: document.querySelector('[data-list="later"]'), rest: document.querySelector('[data-list="rest"]') };

function whenText(days: string[], today: string) {
  const late = daysBetween(dueDay(days), today);
  if (late < 0) return `Review ${show(dueDay(days))}`;
  return late === 0 ? 'Review today' : `Due ${late} day${late === 1 ? '' : 's'} ago`;
}

function render() {
  const saved = Object.fromEntries(SHEET_IDS.map((s) => [s, load(s)]));
  const daysOf = (row: HTMLElement): string[] | undefined => saved[sheetOf(row)][idOf(row)];
  const today = dayOf(new Date());
  for (const row of rows) {
    const days = daysOf(row);
    const due = isDue(days, today);
    row.querySelector('input')!.checked = !!days;
    row.classList.toggle('due', due);
    row.classList.toggle('solved', !!days);
    row.querySelector('[data-when]')!.textContent = days ? whenText(days, today) : '';
    row.querySelector<HTMLElement>('[data-again]')!.hidden = !due;
    const times = row.querySelector('[data-times]');
    if (times && days) times.textContent = `Solved ${days.length === 1 ? 'once' : `${days.length} times`}, last on ${show(days.at(-1)!)}`;
  }

  const fill = (el: HTMLElement, n: number) => {
    const bar = el.querySelector('progress')!;
    bar.value = Math.min(n, bar.max);
    el.querySelector('b')!.textContent = String(bar.value);
    el.classList.toggle('full', bar.value === bar.max);
    const pct = el.querySelector('[data-pct]');
    // rounded down, so that 100% always means finished
    if (pct) pct.textContent = `${Math.floor((bar.value / bar.max) * 100)}%`;
  };
  for (const el of all('[data-meter]')) {
    const mine = all('[data-track]', el.closest('[data-scope]')!);
    fill(el, mine.filter((r) => daysOf(r) && (!el.dataset.level || r.dataset.level === el.dataset.level)).length);
  }
  for (const el of all('[data-sheet-meter]')) fill(el, Object.keys(saved[el.dataset.sheetMeter!]).length);
  for (const b of all<HTMLButtonElement>('[data-reset]')) b.disabled = !rows.some((r) => daysOf(r) && (!b.dataset.reset || r.dataset.topicOf === b.dataset.reset));

  for (const el of all('[data-due]')) {
    const from = el.dataset.due ? [el.dataset.due] : SHEET_IDS;
    const n = from.flatMap((s) => Object.values(saved[s])).filter((d) => isDue(d, today)).length;
    el.textContent = String(n);
    el.hidden = !n;
  }

  if (lists.due && lists.later && lists.rest) {
    const solved = rows.filter(daysOf).sort((a, b) => dueDay(daysOf(a)!).localeCompare(dueDay(daysOf(b)!)));
    lists.due.replaceChildren(...solved.filter((r) => isDue(daysOf(r), today)));
    lists.later.replaceChildren(...solved.filter((r) => !isDue(daysOf(r), today)));
    lists.rest.replaceChildren(...rows.filter((r) => !daysOf(r)));
    for (const el of all('[data-empty]')) el.hidden = !!lists[el.dataset.empty as 'due' | 'later']!.children.length;
    for (const el of all('[data-size]')) el.textContent = String(lists[el.dataset.size as 'due' | 'later']!.children.length);
  }
}

const bar = document.querySelector<HTMLElement>('[data-undo-bar]')!;
const barText = bar.querySelector('span')!;
const undo = bar.querySelector('button')!;
let before: { sheet: string; days: Progress } = { sheet: SHEET_IDS[0], days: {} };
let timer = 0;

/** Applies a change to the ids given in one sheet, and offers to put just those ids back. */
function change(sheet: string, ids: string[], next: (p: Progress) => Progress, message: (p: Progress) => string) {
  const old = load(sheet);
  const now = next(old);
  let text = message(now);
  before = { sheet, days: Object.fromEntries(ids.map((id) => [id, old[id] ?? []])) };
  try {
    localStorage.setItem(keyFor(sheet), JSON.stringify(now));
    const topic = rows.find((r) => idOf(r) === ids[0])?.dataset.topicOf;
    if (topic) localStorage.setItem(topicKey(sheet), topic);
    undo.hidden = false;
  } catch {
    text = 'This browser did not let the page save your progress.';
    undo.hidden = true;
  }
  render();
  barText.textContent = text;
  bar.classList.add('on');
  clearTimeout(timer);
  timer = window.setTimeout(() => bar.classList.remove('on'), 9000);
}

undo.addEventListener('click', () => {
  const p = { ...load(before.sheet), ...before.days };
  localStorage.setItem(keyFor(before.sheet), JSON.stringify(Object.fromEntries(Object.entries(p).filter(([, d]) => d.length))));
  bar.classList.remove('on');
  render();
});

const markSolved = (row: HTMLElement) => {
  const id = idOf(row);
  change(sheetOf(row), [id], (p) => solve(p, id, dayOf(new Date())), (p) => `${row.dataset.title} is solved. It comes back on ${show(dueDay(p[id]))}.`);
};

document.addEventListener('change', (e) => {
  const box = e.target as HTMLInputElement;
  const row = box.closest<HTMLElement>('[data-track]');
  if (!row || box.type !== 'checkbox') return;
  if (box.checked) markSolved(row);
  else change(sheetOf(row), [idOf(row)], (p) => forget(p, [idOf(row)]), () => `${row.dataset.title} is no longer marked as solved.`);
});

document.addEventListener('click', (e) => {
  const el = e.target as HTMLElement;
  const again = el.closest('[data-again]');
  if (again) {
    const place = all('[data-list="due"] [data-again]').indexOf(again as HTMLElement);
    markSolved(again.closest<HTMLElement>('[data-track]')!);
    // the row has moved away, so the keyboard goes on to the next one that is due
    if (place >= 0) (all('[data-list="due"] [data-again]')[place] ?? all('[data-list="due"] [data-again]').at(-1) ?? undo).focus();
  }
  const reset = el.closest<HTMLElement>('[data-reset]');
  if (reset) {
    const sheet = sheetOf(reset);
    const p = load(sheet);
    const name = reset.dataset.reset;
    // a full reset also clears problems whose page no longer exists
    const ids = name ? rows.filter((r) => r.dataset.topicOf === name && p[idOf(r)]).map(idOf) : Object.keys(p);
    const n = `${ids.length} solved problem${ids.length === 1 ? '' : 's'}`;
    const where = ` in ${reset.dataset.title}`;
    if (confirm(`Reset ${n}${where}? Their review dates are cleared too.`)) change(sheet, ids, (q) => forget(q, ids), () => `${n}${where} reset.`);
  }
});

// another tab may change the progress, and a tab left open overnight has to notice the new day
addEventListener('storage', (e) => (e.key === null || SHEET_IDS.some((s) => e.key === keyFor(s))) && render());
document.addEventListener('visibilitychange', () => !document.hidden && render());
addEventListener('pageshow', (e) => e.persisted && render());

render();

// open the topic worked on last, or else the first one
const topics = all<HTMLDetailsElement>('details[data-topic]');
if (topics.length) (topics.find((d) => d.dataset.topic === localStorage.getItem(topicKey(sheetOf(rows[0])))) ?? topics[0]).open = true;
