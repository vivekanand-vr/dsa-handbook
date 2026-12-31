// "Name the pattern": a short problem and four patterns. Answers count towards the points on the practice page.
import { useMemo, useState } from 'react';
import type { Question } from '../data/quiz.ts';
import type { PatternInfo } from '../lib/patterns.ts';
import { nextQuestion } from '../lib/practice.ts';
import { dayOf } from '../lib/progress.ts';
import { useSave } from './useSave.ts';

type Props = { questions: (Question & { id: string })[]; patterns: PatternInfo[]; practice: string };

export default function Quiz({ questions, patterns, practice }: Props) {
  const info = useMemo(() => new Map(patterns.map((p) => [p.id, p])), [patterns]);
  const ids = questions.map((q) => q.id);
  const [save, change] = useSave();
  const [at, go] = useState(() => nextQuestion(ids, save.quiz, null));
  const [answer, setAnswer] = useState<string | null>(null);
  const [row, setRow] = useState({ right: 0, all: 0, run: 0 });
  const q = questions.find((x) => x.id === at)!;
  const options = useMemo(() => [q.pattern, ...info.get(q.pattern)!.near].map((id) => ({ id, k: Math.random() })).sort((a, b) => a.k - b.k).map((o) => info.get(o.id)!), [at]);
  const right = info.get(q.pattern)!;
  const known = ids.filter((id) => save.quiz[id]?.right).length;

  const pick = (id: string) => {
    if (answer) return;
    const ok = id === q.pattern;
    setAnswer(id);
    setRow((r) => ({ right: r.right + +ok, all: r.all + 1, run: ok ? r.run + 1 : 0 }));
    const today = dayOf(new Date());
    change((s) => {
      const old = s.quiz[at] ?? { right: 0, wrong: 0, day: today };
      return { ...s, quiz: { ...s.quiz, [at]: { right: old.right + +ok, wrong: old.wrong + +!ok, day: today } } };
    });
  };

  return (
    <div className="quiz">
      <p className="tally"><span><b>{row.right}</b> of {row.all} right</span><span><b>{row.run}</b> in a row</span><span><b>{known}</b> of {ids.length} questions known</span></p>
      <progress max={ids.length} value={known} aria-label="Questions known" />
      <section>
        <h2 id="question">{q.q}</h2>
        <div className="options" role="group" aria-labelledby="question">
          {options.map((o) => (
            <button type="button" key={o.id} onClick={() => pick(o.id)} aria-disabled={!!answer} className={answer ? (o.id === q.pattern ? 'right' : o.id === answer ? 'wrong' : 'other') : undefined}>
              {o.title}{answer && o.id === q.pattern && <span> ✓</span>}{answer === o.id && o.id !== q.pattern && <span> ✗</span>}
            </button>
          ))}
        </div>
        <div role="status">
          {answer && (
            <div className="why">
              <p><b>{answer === q.pattern ? 'Right.' : `It is: ${right.title}.`}</b> {q.why}</p>
              <p className="soft">Look for this: {right.clue}</p>
              <p><button type="button" className="solid" autoFocus onClick={() => { go(nextQuestion(ids, save.quiz, at)); setAnswer(null); }}>Next question</button> <a href={right.note.href}>Read: {right.note.title}</a> <a href={`${practice}?pattern=${right.id}`}>Practise it</a></p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
