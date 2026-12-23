import {useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject} from 'react';
import {film, steps} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {Forge} from '../lib/forge';
import {center, sparks} from '../lib/sparks';
import {Title} from './Metal';

type Card = {onDone: () => void; reduced: boolean};

/** Whether `ref` is on screen. */
function useSeen(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); io.observe(ref.current!); return () => io.disconnect(); }, [ref]);
  return seen;
}

function Do({children}: {children: ReactNode}) {
  return <button type="button" className="do">{children}</button>;
}

/** 1. Tap to record: the camera locks on and the clock runs. */
function Record({onDone, reduced}: Card) {
  const [state, setState] = useState<'ready' | 'rec' | 'saved'>('ready');
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (state !== 'rec') return;
    const t0 = performance.now(), id = setInterval(() => {
      const t = (performance.now() - t0) / 1000; setTime(t);
      if (t > (reduced ? 0.3 : 2.6)) { setState('saved'); onDone(); }
    }, 60);
    return () => clearInterval(id);
  }, [state, reduced, onDone]);
  return (
    <div className={`pic shot ${state}`} onClick={() => state !== 'rec' && setState('rec')}>
      <div className="art on"><img src={steps.art} alt="" loading="lazy" decoding="async" /></div>
      <i className="focus" />
      <span className="clock"><i />{state === 'ready' ? steps.ready : `0:0${Math.floor(time)}.${Math.floor((time % 1) * 10)}`}</span>
      <Do>{state === 'ready' ? steps.record : state === 'rec' ? steps.recording : steps.again}</Do>
    </div>
  );
}

/** 2. Pull the plate down and back up; every full rep counts and leaves its path. */
function Reps({onDone, reduced}: Card) {
  const plate = useRef<HTMLDivElement>(null), line = useRef<SVGPolylineElement>(null);
  const [count, setCount] = useState(0);
  /** y: 0 is locked out, 1 is the bottom. */
  const s = useRef({y: 0, deep: false, held: false, moved: false, raf: 0, trail: [] as string[], count: 0});
  const finish = useRef(onDone); finish.current = onDone;

  const put = (y: number) => {
    const r = s.current; r.y = Math.max(0, Math.min(1, y));
    const x = Math.sin(r.y * 3 + (r.deep ? 0.9 : 0)) * 7;
    plate.current!.style.setProperty('--y', String(r.y)); plate.current!.style.setProperty('--x', `${x}px`);
    r.trail.push(`${50 + x * 0.8},${8 + r.y * 84}`); if (r.trail.length > 70) r.trail.shift(); line.current!.setAttribute('points', r.trail.join(' '));
    if (r.y > 0.85) r.deep = true;
    if (r.deep && r.y < 0.12) { r.deep = false; r.count++; setCount(r.count); if (r.count === steps.reps) { sparks(...center(plate.current!)); finish.current(); } }
  };
  /** Moves the bar by itself: a whole rep, or just back up after letting go. */
  const lift = (from: number, down: boolean) => {
    const r = s.current; cancelAnimationFrame(r.raf);
    if (reduced) { if (down) put(1); put(0); return; }
    const t0 = performance.now(), length = down ? 1100 : 350 * from + 80;
    const tick = (now: number) => { const p = Math.min(1, (now - t0) / length); put(down ? Math.sin(p * Math.PI) : from * (1 - p) ** 2); if (p < 1) r.raf = requestAnimationFrame(tick); else { r.raf = 0; put(0); } };
    r.raf = requestAnimationFrame(tick);
  };
  useEffect(() => { const r = s.current; return () => cancelAnimationFrame(r.raf); }, []);

  const start = useRef({at: 0, y: 0, room: 1});
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const r = s.current; cancelAnimationFrame(r.raf); r.raf = 0; r.held = true; r.moved = false; e.currentTarget.setPointerCapture(e.pointerId);
    start.current = {at: e.clientY, y: r.y, room: e.currentTarget.parentElement!.clientHeight * 0.42};
  };
  const move = (e: PointerEvent) => { const r = s.current; if (!r.held) return; const d = e.clientY - start.current.at; if (Math.abs(d) > 4) r.moved = true; if (r.moved) put(start.current.y + d / start.current.room); };
  const up = () => { const r = s.current; if (!r.held) return; r.held = false; if (r.moved) lift(r.y, false); };

  return (
    <div className="pic lift" onClick={() => { const r = s.current; if (r.moved) { r.moved = false; return; } if (!r.raf) lift(0, true); }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline ref={line} /></svg>
      <b key={count} className="tally shine">{count}</b>
      <div ref={plate} className="disc" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><i /></div>
      <Do>{steps.rep}</Do>
    </div>
  );
}

/** 3. Slide across the bars to read each rep's speed. The last one is a grind. */
function Speed({onDone}: Card) {
  const {speeds} = film.set, fastest = Math.max(...speeds), last = speeds.length - 1;
  const [at, setAt] = useState(-1);
  const pick = (i: number) => { setAt(i); if (i === last) onDone(); };
  const slide = (e: PointerEvent<HTMLDivElement>) => { const b = e.currentTarget.getBoundingClientRect(); const i = Math.max(0, Math.min(last, Math.floor(((e.clientX - b.left) / b.width) * speeds.length))); if (i !== at) pick(i); };
  return (
    <div className="pic speed">
      <p className={at === last ? 'mps grind' : 'mps'} aria-live="polite">{at < 0 ? steps.slide : <><b>{speeds[at].toFixed(2)}</b> m/s <span>{at === last ? steps.grind : `Rep ${at + 1}`}</span></>}</p>
      <div className="vb" onPointerDown={slide} onPointerMove={slide}>
        {speeds.map((v, i) => <span key={i} className={i === at ? 'on' : at >= 0 && i > at ? 'off' : ''}><i style={{'--h': `${(v / fastest) * 100}%`} as CSSProperties} /></span>)}
      </div>
      <button type="button" className="do" onClick={() => pick(at >= last ? 0 : at + 1)}>{steps.next}</button>
    </div>
  );
}

/** 4. Swing the hammer yourself. The third blow is the PR. */
function Hammer({onDone, reduced}: Card) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), swing = useRef(() => {});
  const seen = useSeen(box);
  const [hits, setHits] = useState(0);
  const finish = useRef(onDone); finish.current = onDone;
  const tally = useRef(0);
  useEffect(() => {
    if (!seen) return;
    const c = canvas.current!, g = c.getContext('2d')!; let forge = new Forge(), raf = 0, last = performance.now(), busy = 0, live = false, again = false;
    const draw = () => {
      const w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2), k = Math.min(w / 270, h / 235);
      if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.translate(w / 2 - 168 * k, h * 0.66 - 152 * k); g.scale(k, k); forge.draw(g);
    };
    const hit = () => { tally.current = tally.current >= 3 ? 1 : tally.current + 1; setHits(tally.current); if (tally.current === 3) finish.current(); };
    swing.current = () => {
      if (busy > 0) { again = true; return; }
      const epic = tally.current === 2;
      forge = new Forge({blows: 1, speed: 2.4, epic, onStrike: hit}); live = true; busy = 0.6;
      if (reduced) { forge.still(); draw(); busy = 0; }
    };
    const tick = (now: number) => { raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now; busy -= dt; if (busy <= 0 && again) { again = false; swing.current(); } if (live) forge.step(dt); draw(); };
    if (reduced) draw(); else raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); swing.current = () => {}; };
  }, [seen, reduced]);
  return (
    <div ref={box} className={`pic anvil h${hits}`} onClick={() => swing.current()}>
      <canvas ref={canvas} />
      <div className="blows">{[1, 2, 3].map((n) => <i key={n} className={n <= hits ? 'on' : ''} />)}</div>
      {hits === 3 && <strong>{steps.hit}</strong>}
      <Do>{hits === 3 ? steps.again : steps.swing}</Do>
    </div>
  );
}

const CARDS = [Record, Reps, Speed, Hammer];

/** One set from start to finish, done by whoever is on the page: film it, lift it, read it, hammer the PR. */
export function Steps() {
  const reduced = useReducedMotion();
  const [done, setDone] = useState([false, false, false, false]);
  const [run, setRun] = useState(0);
  const finish = useRef([0, 1, 2, 3].map((i) => () => setDone((d) => (d[i] ? d : d.map((v, k) => v || k === i)))));
  const next = done.indexOf(false);
  return (
    <section id="how">
      <div className="wrap">
        <Title lines={steps.heading} />
        <p className="lead" aria-live="polite">{next < 0 ? steps.finished : steps.body}{next < 0 && <button type="button" className="redo" onClick={() => { setDone([false, false, false, false]); setRun(run + 1); }}>{steps.redo}</button>}</p>
        <ol className="four play">
          {steps.items.map((s, i) => {
            const Picture = CARDS[i];
            return (
              <li key={s.title} className={done[i] ? 'done' : i === next ? 'next' : ''}>
                <Picture key={run} onDone={finish.current[i]} reduced={reduced} />
                <div className="txt">
                  <h3><i aria-hidden="true">{done[i] ? '✓' : i + 1}</i>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
