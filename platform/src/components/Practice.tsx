// The practice page: choose topics, get a set of links, record how it went. The rules are in lib/practice.ts.
import { useEffect, useMemo, useState } from 'react';
import type { PatternInfo } from '../lib/patterns.ts';
import { annotate, comesBack, CONTEST_MINUTES, dueItems, type Entry, HIDDEN, history, type Item, type Kind, lastNote, type Level, levelFor, milestones, mistakes, NOTE_LENGTH, pickSet, points, RANKS, rankOf, record, type Result, type Save, startOf, stepsOf, streak } from '../lib/practice.ts';
import { dayOf, keyFor, parseProgress } from '../lib/progress.ts';
import { useSave } from './useSave.ts';

type Props = { items: Item[]; patterns: PatternInfo[]; topics: { slug: string; title: string }[]; base: string };
const MODES: { kind: Kind; title: string; text: string }[] = [
  { kind: 'focus', title: 'Focus', text: 'A few patterns, easy to hard. For learning something new.' },
  { kind: 'mixed', title: 'Mixed', text: 'Random order, pattern hidden. For learning to recognise.' },
  { kind: 'contest', title: 'Contest', text: `One easy, two medium, one hard in ${CONTEST_MINUTES} minutes.` },
  { kind: 'review', title: 'Review', text: 'Only problems that are due again.' },
];
const LEVELS: Level[] = ['Easy', 'Medium', 'Hard'];
const RESULTS: { r: Result; text: string }[] = [
  { r: 'alone', text: 'Solved alone' },
  { r: 'hint', text: 'Solved with a hint' },
  { r: 'solution', text: 'Needed the solution' },
];
const HINTS = ['Show a hint', 'Name the pattern', 'Show the solution'];
const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

function Clock({ end }: { end: number }) {
  const [now, tick] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  if (!left) return <p className="clock over" role="status">Time is up. Finish the open ones anyway, and record them honestly.</p>;
  return <p className="clock" role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')} left</p>;
}

export default function Practice({ items, patterns, topics, base }: Props) {
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const info = useMemo(() => new Map(patterns.map((p) => [p.id, p])), [patterns]);
  const [save, change] = useSave((id) => byId.has(id));
  const [chosen, choose] = useState<string[]>(() => {
    const ask = new URLSearchParams(location.search);
    const topic = ask.get('topic');
    return patterns.filter((p) => p.id === ask.get('pattern') || p.topic === topic).map((p) => p.id);
  });
  const [kind, setKind] = useState<Kind>('focus');
  const [levels, setLevels] = useState<Level[]>(LEVELS);
  const [count, setCount] = useState(5);
  const [skipTicked, setSkip] = useState(false);
  const [note, say] = useState('');
  const [copied, setCopied] = useState(false);

  const today = dayOf(new Date());
  const by = history(save.log);
  const levelOf = (id: string) => byId.get(id)?.level;
  const ranks = patterns.map((p) => {
    const mine = items.filter((i) => i.pattern === p.id);
    return { ...p, mine, rank: rankOf(mine, by), steps: stepsOf(mine, by) };
  });
  const total = points(save, levelOf);
  const level = levelFor(total);
  const due = dueItems(items, save.log, today);
  const run = streak(save.log, today);
  const wrote = mistakes(save.log, (id) => byId.get(id)?.pattern);
  const write = (id: string, on: string, text: string) => change((s) => annotate(s, id, on, text));
  const goals = milestones(save, ranks, levelOf);

  const start = (k: Kind, only: string[]) => {
    const skip = skipTicked ? new Set(Object.keys(parseProgress(localStorage.getItem(keyFor('a2z'))))) : undefined;
    const all = only.length ? only : patterns.filter((p) => !p.extra || k === 'review').map((p) => p.id);
    const set = pickSet(items, save.log, { kind: k, patterns: all, levels, count, today, skip });
    if (!set.length) return say(k === 'review' ? 'Nothing is due here today. New problems come from the other three kinds of set.' : k === 'focus' ? 'No new problems left for this choice. Add a topic or a level.' : 'No new problems with a hidden pattern left for this choice. Add a topic or a level, or take a focus set.');
    say(k !== 'contest' && set.length < count ? `Only ${many(set.length, 'problem')} left for this choice.` : '');
    const now = Date.now();
    change((s) => ({ ...s, set: { kind: k, ids: set.map((i) => i.id), hints: {}, results: {}, start: now, ...(k === 'contest' ? { end: now + CONTEST_MINUTES * 60000 } : {}) } }));
    requestAnimationFrame(() => document.getElementById('set')?.focus());
  };
  const toggle = (ids: string[], on: boolean) => choose((c) => (on ? [...new Set([...c, ...ids])] : c.filter((x) => !ids.includes(x))));

  const set = save.set;
  const setItems = set ? set.ids.map((id) => byId.get(id)!) : [];
  const done = set ? Object.keys(set.results).length : 0;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(setItems.map((i, n) => `${n + 1}. ${i.title}: ${i.link}`).join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      say('The browser did not allow copying.');
    }
  };

  return (
    <div className="practice">
      <dl className="score">
        <div><dt>Level</dt><dd>{level}</dd><progress max={startOf(level + 1) - startOf(level)} value={total - startOf(level)} aria-label="Progress to the next level" /><span>{startOf(level + 1) - total} points to level {level + 1}</span></div>
        <div><dt>Days in a row</dt><dd>{run}</dd><span>{by.size ? `${many(by.size, 'problem')} tried so far` : 'One problem starts it'}</span></div>
        <div><dt>Due again</dt><dd>{due.length}</dd><span>{due.length ? <button type="button" onClick={() => start('review', [])}>Review them</button> : 'Problems return after some days'}</span></div>
        <div><dt>Patterns mastered</dt><dd>{ranks.filter((r) => r.rank === 3).length}<small> / {patterns.length}</small></dd><span>{ranks.filter((r) => r.rank === 2).length} more are solid</span></div>
      </dl>

      {set && (
        <section className="set" id="set" tabIndex={-1} aria-label="Your set">
          <header>
            <div>
              <h2>{set.kind === 'contest' ? 'Your contest' : `Your ${set.kind} set`}</h2>
              <p className="soft">{done} of {set.ids.length} recorded. Solve on the linked site, then come back and say how it went.</p>
            </div>
            {set.end && done < set.ids.length && <Clock end={set.end} />}
            <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy links'}</button>
          </header>
          <ol>
            {setItems.map((i) => {
              const p = info.get(i.pattern)!;
              const result = set.results[i.id];
              const shown = set.hints[i.id] ?? 0;
              const open = !HIDDEN.includes(set.kind) || !!result || shown >= 2;
              const back = by.get(i.id);
              const now = result && back?.at(-1);
              const old = lastNote(now ? back!.slice(0, -1) : back);
              return (
                <li key={i.id} className={result ? 'has' : undefined}>
                  <div className="head">
                    <a className="go" href={i.link} target="_blank" rel="noopener">{i.title}<span> on {i.site} ↗</span></a>
                    <span className={`level ${i.level.toLowerCase()}`}>{i.level}</span>
                    <span className="soft">{open ? <a href={p.note.href}>{p.title}</a> : 'Pattern hidden'}</span>
                  </div>
                  {shown > 0 && !result && <p className="hint">{p.clue}{shown >= 2 && <> The pattern is <b>{p.title}</b>. Read <a href={p.note.href}>{p.note.title}</a>.</>}{shown >= 3 && <> Here is the <a href={`${base}/${i.id}`}>solution with its explanation</a>. Close it before you write your own.</>}</p>}
                  {old && (result || shown > 0 ? <p className="hint"><b>Your note from {day(old.day)}:</b> {old.note}</p> : <p className="after">You left yourself a note on {day(old.day)}. Try to remember it. It opens with the first hint.</p>)}
                  <div className="row">
                    {!result && shown < 3 && <button type="button" className="quiet" onClick={() => change((s) => (s.set ? { ...s, set: { ...s.set, hints: { ...s.set.hints, [i.id]: shown + 1 } } } : s))}>{HINTS[shown]}</button>}
                    <span className="results" role="group" aria-label={`Result for ${i.title}`}>
                      {RESULTS.map(({ r, text }) => {
                        const off = (r === 'alone' && shown > 0) || (r === 'hint' && shown > 2);
                        return <button type="button" key={r} aria-pressed={result === r} disabled={off} title={off ? 'You opened a hint for this one' : undefined} onClick={() => change((s) => (s.set?.ids.includes(i.id) ? record(s, i.id, r, today) : s))}>{text}</button>;
                      })}
                    </span>
                  </div>
                  {now && (result !== 'alone' || now.note) && <label className="missed">What did you miss?<input type="text" maxLength={NOTE_LENGTH} placeholder="For example: did not see that the answers are ordered" value={now.note ?? ''} onChange={(e) => write(i.id, now.day, e.target.value)} /></label>}
                  {result && <p className="after">Comes back on {day(comesBack(back!))}. <a href={`${base}/${i.id}`}>Compare with the solution here</a></p>}
                </li>
              );
            })}
          </ol>
          <footer>
            {done === set.ids.length && <p><b>Set complete.</b> {setItems.some((i) => set.results[i.id] !== 'alone' && !by.get(i.id)?.at(-1)?.note) ? 'Before you leave: write one line on what you missed for each problem you did not solve alone. You will see it when the problem comes back.' : 'Well done.'}</p>}
            <button type="button" className={done === set.ids.length ? 'solid' : 'quiet'} onClick={() => change((s) => ({ ...s, set: null }))}>{done === set.ids.length ? 'Finish' : 'Close this set'}</button>
            {done > 0 && done < set.ids.length && <span className="soft">What you recorded is kept.</span>}
          </footer>
        </section>
      )}

      <section className="build">
        <h2>{set ? 'Start another set' : 'Build a set'}</h2>
        <fieldset className="modes">
          <legend>Kind of set</legend>
          {MODES.map((m) => (
            <label key={m.kind}><input type="radio" name="kind" checked={kind === m.kind} onChange={() => setKind(m.kind)} /><b>{m.title}</b><span>{m.text}</span></label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Topics <span className="soft">{chosen.length ? `(${chosen.length} of ${patterns.length} patterns)` : '(none chosen means all but the contest topics)'}</span></legend>
          <div className="chips">
            {topics.map((t) => {
              const ids = patterns.filter((p) => p.topic === t.slug).map((p) => p.id);
              const on = ids.filter((id) => chosen.includes(id)).length;
              return <label key={t.slug} className={on && on < ids.length ? 'part' : undefined}><input type="checkbox" checked={on === ids.length} onChange={(e) => toggle(ids, e.target.checked)} />{t.title}</label>;
            })}
          </div>
          {chosen.length > 0 && <button type="button" className="quiet" onClick={() => choose([])}>Clear topics</button>}
        </fieldset>
        {kind !== 'contest' && (
          <div className="two">
            {kind !== 'review' && (
              <fieldset>
                <legend>Levels</legend>
                <div className="chips">
                  {LEVELS.map((l) => <label key={l}><input type="checkbox" checked={levels.includes(l)} onChange={(e) => setLevels((c) => LEVELS.filter((x) => (x === l ? e.target.checked : c.includes(x))))} />{l}</label>)}
                </div>
              </fieldset>
            )}
            <fieldset>
              <legend>Problems</legend>
              <div className="chips">{[3, 5, 8, 12].map((n) => <label key={n}><input type="radio" name="count" checked={count === n} onChange={() => setCount(n)} />{n}</label>)}</div>
            </fieldset>
          </div>
        )}
        {kind !== 'review' && <label className="check"><input type="checkbox" checked={skipTicked} onChange={(e) => setSkip(e.target.checked)} />Leave out problems I ticked in the A2Z tracker</label>}
        <p className="start">
          <button type="button" className="solid" disabled={!levels.length && kind !== 'contest' && kind !== 'review'} onClick={() => start(kind, chosen)}>{set && done < set.ids.length ? 'Replace the current set' : 'Get my set'}</button>
          <span role="status">{note}</span>
        </p>
      </section>

      <section id="mistakes">
        <h2>Mistake log</h2>
        {wrote.length ? <p className="soft map-help">Your own words on what you missed, most frequent pattern first. Read it before a contest or an interview. Empty a line to remove it.</p> : <p className="soft map-help">Nothing here yet. When you needed a hint or the solution, write one line on what you missed. It is collected here and shown again when the problem comes back.</p>}
        {wrote.map(({ pattern, notes }) => (
          <details className="mistakes" key={pattern}>
            <summary>{info.get(pattern)!.title} <span className="soft">{many(notes.length, 'note')}</span></summary>
            <ul>{notes.map((e) => <Mistake key={`${e.id} ${e.day}`} entry={e} title={byId.get(e.id)!.title} href={`${base}/${e.id}`} write={write} />)}</ul>
            <p><button type="button" onClick={() => start('focus', [pattern])}>Practise this</button> <a href={info.get(pattern)!.note.href}>{info.get(pattern)!.note.title}</a></p>
          </details>
        ))}
      </section>

      <section>
        <h2>Pattern map</h2>
        <p className="soft map-help"><b>Solid</b>: three problems solved alone, at least one of them medium. <b>Mastered</b>: also one solved again after a week, and one with the pattern hidden. A pattern with fewer problems needs all of them.</p>
        <ul className="legend-ranks">{RANKS.map((r, i) => <li key={r} className={`rank-${i}`}><i />{r}: {ranks.filter((x) => x.rank === i).length}</li>)}</ul>
        <div className="map">
          {topics.map((t) => (
            <div key={t.slug}>
              <h3>{t.title}</h3>
              <ul>
                {ranks.filter((r) => r.topic === t.slug).map((r) => (
                  <li key={r.id}>
                    <details className={`rank-${r.rank}`} name="pattern">
                      <summary><i />{r.title}<span className="vh">, {RANKS[r.rank]}</span></summary>
                      <ul className="steps-left">
                        <li className={r.steps.alone >= r.steps.need ? 'yes' : undefined}>{Math.min(r.steps.alone, r.steps.need)} of {r.steps.need} solved alone</li>
                        {r.steps.needMedium && <li className={r.steps.medium ? 'yes' : undefined}>One of them medium or hard</li>}
                        <li className={r.steps.comeback ? 'yes' : undefined}>One solved again after a week</li>
                        {r.steps.needMixed && <li className={r.steps.mixed ? 'yes' : undefined}>One solved with the pattern hidden</li>}
                      </ul>
                      <p><button type="button" onClick={() => start('focus', [r.id])}>Practise this</button> <a href={r.note.href}>{r.note.title}</a></p>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Milestones</h2>
        <ul className="goals">{goals.map((g) => <li key={g.title} className={g.done ? 'yes' : undefined}><b>{g.title}</b><span>{g.text}</span><small>{g.done ? 'Reached' : 'Open'}</small></li>)}</ul>
      </section>

      <Backup save={save} replace={(s) => change(() => s)} known={(id) => byId.has(id)} />
    </div>
  );
}

/** One line of the mistake log. It is saved on leaving the field, so that emptying it to write something new does not remove it. */
function Mistake({ entry, title, href, write }: { entry: Entry; title: string; href: string; write: (id: string, day: string, text: string) => void }) {
  return (
    <li>
      <span><a href={href}>{title}</a> <small className="soft">{day(entry.day)}</small></span>
      <input type="text" key={entry.note} maxLength={NOTE_LENGTH} defaultValue={entry.note} aria-label={`Your note on ${title}`} onBlur={(e) => e.target.value !== entry.note && write(entry.id, entry.day, e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
    </li>
  );
}

function Backup({ save, replace, known }: { save: Save; replace: (s: Save) => void; known: (id: string) => boolean }) {
  const [sure, ask] = useState(false);
  const [text, say] = useState('');
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(save)], { type: 'application/json' }));
    a.download = `dsa-practice-${dayOf(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const upload = async (file?: File) => {
    if (!file) return;
    const { parseSave } = await import('../lib/practice.ts');
    const next = parseSave(await file.text(), known);
    if (!next.log.length && !Object.keys(next.quiz).length) return say('That file holds no practice progress. Nothing was changed.');
    replace(next);
    say(`Loaded ${many(next.log.length, 'result')}.`);
  };
  return (
    <details className="backup">
      <summary>Save, move or delete my progress</summary>
      <p>Progress is stored only in this browser. It is separate from both trackers. Loading a file replaces what is here.</p>
      <p className="row">
        <button type="button" onClick={download}>Download a copy</button>
        <label className="file">Load a copy<input type="file" accept="application/json,.json" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ''; }} /></label>
        {sure ? <><button type="button" onClick={() => { replace({ log: [], set: null, quiz: {} }); ask(false); say('Progress deleted.'); }}>Yes, delete everything</button><button type="button" className="quiet" onClick={() => ask(false)}>Keep it</button></> : <button type="button" className="quiet" onClick={() => ask(true)}>Delete my practice progress</button>}
        <span role="status">{text}</span>
      </p>
    </details>
  );
}
