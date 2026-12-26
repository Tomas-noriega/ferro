import {useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent} from 'react';
import {logDemo} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {center, sparks} from '../lib/sparks';
import {Chips, Plate, Title} from './Metal';

type Entry = {id: number; lift: string; weight: number; reps: number; pr: boolean};
const {min, max, step} = logDemo.weight, GAP = 14;
const marks = Array.from({length: (max - min) / 25 + 1}, (_, i) => min + i * 25);
const fit = (w: number) => Math.max(min, Math.min(max, Math.round(w / step) * step));
/** The app's estimated max: the average of the Epley and Brzycki formulas. */
const estimate = (w: number, r: number) => (r === 1 ? w : (w * (1 + r / 30) + (w * 36) / (37 - r)) / 2);

/** Log a set by hand: pick a lift, spin the weight, set the reps. It plays by itself until someone touches it. */
export function LogDemo() {
  const box = useRef<HTMLDivElement>(null), rows = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();
  const [on, setOn] = useState(false);
  const [mine, setMine] = useState(false);
  const [lift, setLift] = useState(0);
  const [weight, setWeight] = useState(logDemo.lifts[0].weight);
  const [reps, setReps] = useState(logDemo.lifts[0].reps);
  const [best, setBest] = useState<{weight: number; reps: number}[]>(logDemo.lifts.map(({weight, reps}) => ({weight, reps})));
  const [log, setLog] = useState<Entry[]>([]);
  const [press, setPress] = useState(false);
  const [held, setHeld] = useState(false);
  const count = useRef(0), drag = useRef({x: 0, w: 0});

  const add = () => {
    const pr = estimate(weight, reps) > estimate(best[lift].weight, best[lift].reps) + 0.01;
    setLog([{id: ++count.current, lift: logDemo.lifts[lift].name, weight, reps, pr}, ...log].slice(0, 2));
    if (pr) setBest(best.map((b, i) => (i === lift ? {weight, reps} : b)));
    setPress(true); setTimeout(() => setPress(false), 160);
    if (pr) setTimeout(() => { const badge = rows.current?.querySelector('em'); if (badge) sparks(...center(badge)); }, 330);
  };
  const latest = useRef(add); latest.current = add;

  useEffect(() => { const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), {threshold: 0.3}); io.observe(box.current!); return () => io.disconnect(); }, []);

  // Until it's touched: go to the next lift, spin the weight past the best, add the set.
  useEffect(() => {
    if (!on || mine || reduced) return;
    const ids: number[] = []; let n = 0;
    const later = (ms: number, f: () => void) => ids.push(window.setTimeout(f, ms));
    const turn = () => {
      const i = n++ % logDemo.lifts.length, l = logDemo.lifts[i];
      if (i === 0) { setLog([]); setBest(logDemo.lifts.map(({weight, reps}) => ({weight, reps}))); }
      setLift(i); setWeight(l.weight); setReps(l.reps);
      later(700, () => setWeight(l.weight + 10)); later(1900, () => latest.current()); later(4600, turn);
    };
    later(500, turn);
    return () => ids.forEach(clearTimeout);
  }, [on, mine, reduced]);

  const pick = (i: number) => { setLift(i); setWeight(best[i].weight); setReps(best[i].reps); };
  const down = (e: PointerEvent<HTMLDivElement>) => { drag.current = {x: e.clientX, w: weight}; setHeld(true); e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (held) setWeight(fit(drag.current.w - ((e.clientX - drag.current.x) / GAP) * step)); };
  const keys = (e: KeyboardEvent) => { const d = ({ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step} as Record<string, number>)[e.key]; if (d) { e.preventDefault(); setWeight(fit(weight + d)); } };

  return (
    <section id="log">
      <div className="wrap type">
        <div>
          <Title lines={logDemo.heading} />
          <p className="lead">{logDemo.body}</p>
          <p className="nudge">{logDemo.hint}</p>
        </div>
        <div ref={box} className="logger" onPointerDownCapture={() => setMine(true)} onKeyDownCapture={() => setMine(true)}>
          <Plate>
            <Chips name="lift" label={logDemo.fields[0]} options={logDemo.lifts.map((l, i) => ({id: String(i), name: l.name}))} value={String(lift)} onPick={(id) => pick(Number(id))} />
            <div className="weigh">
              <button type="button" aria-label="Less weight" onClick={() => setWeight(fit(weight - step))}>−</button>
              <p><b className={held ? 'digits still' : 'digits'}>{[...String(weight)].map((d, i) => <span key={`${i}-${d}`} className="shine">{d}</span>)}</b> lb</p>
              <button type="button" aria-label="More weight" onClick={() => setWeight(fit(weight + step))}>+</button>
            </div>
            <div className={held ? 'ruler held' : 'ruler'} role="slider" tabIndex={0} aria-label={logDemo.fields[1]} aria-valuemin={min} aria-valuemax={max} aria-valuenow={weight} onKeyDown={keys} onPointerDown={down} onPointerMove={move} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)}>
              <div style={{'--at': `${(-(weight - min) / step) * GAP}px`, '--gap': `${GAP}px`, width: ((max - min) / step) * GAP + 2} as CSSProperties}>
                {marks.map((m) => <span key={m} style={{left: ((m - min) / step) * GAP}}>{m}</span>)}
              </div>
            </div>
            <div className="repset">
              <span>{logDemo.fields[2]}</span>
              <div role="group" aria-label={logDemo.fields[2]}>
                {logDemo.reps.map((r) => <button key={r} type="button" aria-pressed={r === reps} onClick={() => setReps(r)}>{r}</button>)}
              </div>
            </div>
            <p className="beat">{logDemo.best} <b>{best[lift].weight} × {best[lift].reps}</b></p>
            <button type="button" className={press ? 'btn hit' : 'btn'} onClick={add}>{logDemo.add}</button>
            <ul ref={rows} className="sets" aria-live={mine ? 'polite' : 'off'}>
              {log.map((s) => (
                <li key={s.id} className={s.pr ? 'pr1' : ''}>
                  <span><b>{s.lift}</b><span className="muted">{s.weight} lb × {s.reps}</span></span>
                  {s.pr && <em>{logDemo.badge}</em>}
                </li>
              ))}
              {!log.length && <li className="none">{logDemo.empty}</li>}
            </ul>
          </Plate>
        </div>
      </div>
    </section>
  );
}
