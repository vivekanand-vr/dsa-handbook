// Checkboxes, counts and the review list. Progress lives in this browser's localStorage.
import { dayOf, daysBetween, dueDay, forget, isDue, parseProgress, type Progress, solve } from './progress.ts';

const KEY = 'dsa-progress';
const TOPIC = 'dsa-topic'; // the topic worked on last
const all = <T extends HTMLElement>(q: string, from: ParentNode = document) => [...from.querySelectorAll<T>(q)];
const load = () => parseProgress(localStorage.getItem(KEY));
const show = (day: string) => new Date(`${day}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const rows = all('[data-track]');
const idOf = (row: HTMLElement) => row.dataset.track!;
const lists = { due: document.querySelector('[data-list="due"]'), later: document.querySelector('[data-list="later"]'), rest: document.querySelector('[data-list="rest"]') };

function whenText(days: string[], today: string) {
  const late = daysBetween(dueDay(days), today);
  if (late < 0) return `Review ${show(dueDay(days))}`;
  return late === 0 ? 'Review today' : `Due ${late} day${late === 1 ? '' : 's'} ago`;
}

function render() {
  const p = load();
  const today = dayOf(new Date());
  for (const row of rows) {
    const days = p[idOf(row)];
    const due = isDue(days, today);
    row.querySelector('input')!.checked = !!days;
    row.classList.toggle('due', due);
    row.querySelector('[data-when]')!.textContent = days ? whenText(days, today) : '';
    row.querySelector<HTMLElement>('[data-again]')!.hidden = !due;
    const times = row.querySelector('[data-times]');
    if (times && days) times.textContent = `Solved ${days.length === 1 ? 'once' : `${days.length} times`}, last on ${show(days.at(-1)!)}`;
  }

  for (const el of all('[data-tally]')) {
    const mine = rows.filter((r) => !el.dataset.tally || r.dataset.module === el.dataset.tally);
    const n = mine.filter((r) => p[idOf(r)]).length;
    el.querySelector('b')!.textContent = String(n);
    el.querySelector('progress')!.value = n;
  }
  for (const b of all<HTMLButtonElement>('[data-reset]')) b.disabled = !rows.some((r) => p[idOf(r)] && (!b.dataset.reset || r.dataset.module === b.dataset.reset));

  const dueCount = Object.values(p).filter((d) => isDue(d, today)).length;
  for (const el of all('[data-due]')) {
    el.textContent = String(dueCount);
    el.hidden = !dueCount;
  }

  if (lists.due && lists.later && lists.rest) {
    const solved = rows.filter((r) => p[idOf(r)]).sort((a, b) => dueDay(p[idOf(a)]).localeCompare(dueDay(p[idOf(b)])));
    lists.due.replaceChildren(...solved.filter((r) => isDue(p[idOf(r)], today)));
    lists.later.replaceChildren(...solved.filter((r) => !isDue(p[idOf(r)], today)));
    lists.rest.replaceChildren(...rows.filter((r) => !p[idOf(r)]));
    for (const el of all('[data-empty]')) el.hidden = !!lists[el.dataset.empty as 'due' | 'later']!.children.length;
    for (const el of all('[data-size]')) el.textContent = String(lists[el.dataset.size as 'due' | 'later']!.children.length);
  }
}

const bar = document.querySelector<HTMLElement>('[data-undo-bar]')!;
const barText = bar.querySelector('span')!;
const undo = bar.querySelector('button')!;
let before: Progress = {};
let timer = 0;

/** Applies a change to the ids given, and offers to put just those ids back. */
function change(ids: string[], next: (p: Progress) => Progress, message: (p: Progress) => string) {
  const old = load();
  const now = next(old);
  let text = message(now);
  before = Object.fromEntries(ids.map((id) => [id, old[id] ?? []]));
  try {
    localStorage.setItem(KEY, JSON.stringify(now));
    localStorage.setItem(TOPIC, rows.find((r) => idOf(r) === ids[0])?.dataset.module ?? '');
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
  const p = { ...load(), ...before };
  localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(p).filter(([, d]) => d.length))));
  bar.classList.remove('on');
  render();
});

const markSolved = (row: HTMLElement) => {
  const id = idOf(row);
  change([id], (p) => solve(p, id, dayOf(new Date())), (p) => `${row.dataset.title} is solved. It comes back on ${show(dueDay(p[id]))}.`);
};

document.addEventListener('change', (e) => {
  const box = e.target as HTMLInputElement;
  const row = box.closest<HTMLElement>('[data-track]');
  if (!row || box.type !== 'checkbox') return;
  if (box.checked) markSolved(row);
  else change([idOf(row)], (p) => forget(p, [idOf(row)]), () => `${row.dataset.title} is no longer marked as solved.`);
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
    const p = load();
    const name = reset.dataset.reset;
    // a full reset also clears problems whose page no longer exists
    const ids = name ? rows.filter((r) => r.dataset.module === name && p[idOf(r)]).map(idOf) : Object.keys(p);
    const n = `${ids.length} solved problem${ids.length === 1 ? '' : 's'}`;
    const where = name ? ` in ${reset.dataset.title}` : '';
    if (confirm(`Reset ${n}${where}? Their review dates are cleared too.`)) change(ids, (q) => forget(q, ids), () => `${n}${where} reset.`);
  }
});

// another tab may change the progress, and a tab left open overnight has to notice the new day
addEventListener('storage', (e) => (e.key === KEY || e.key === null) && render());
document.addEventListener('visibilitychange', () => !document.hidden && render());
addEventListener('pageshow', (e) => e.persisted && render());

render();

// open the topic worked on last, or else the first one
const topics = all<HTMLDetailsElement>('details[data-topic]');
if (topics.length) (topics.find((d) => d.dataset.topic === localStorage.getItem(TOPIC)) ?? topics[0]).open = true;
