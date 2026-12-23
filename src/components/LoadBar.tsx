import {useCallback, useEffect, useRef, useState} from 'react';
import {pr} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {drawBarbell, fit, fits, metalOf, type Disc} from '../lib/barbell';
import {Attempt} from './Attempt';
import {Bolt, Plate, Tag, Title} from './Metal';

export const lb = (n: number) => `${n} lb`;
type Spark = {x: number; y: number; vx: number; vy: number; life: number};

/** Load the bar, and once it beats the example best, go for the PR. */
export function LoadBar() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const go = useRef<HTMLButtonElement>(null);
  const redraw = useRef(() => {});
  const discs = useRef<Disc[]>([]);
  const ids = useRef(1);
  const [side, setSide] = useState<Disc[]>([{w: 45, t: 1, id: 0}]);
  const [lifting, setLifting] = useState(false);
  const reduced = useReducedMotion();
  const total = pr.bar + 2 * side.reduce((a, d) => a + d.w, 0);

  useEffect(() => {
    const c = canvas.current!, g = c.getContext('2d')!;
    let raf = 0, last = 0, jolt = 0, sparks: Spark[] = [];
    const paint = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, f = dt * 60, [w, h] = fit(g), k = Math.min(w / 590, h / 190);
      last = now;
      let busy = false;
      for (const d of discs.current) {
        if (d.t >= 1) continue;
        d.t = Math.min(1, d.t + dt / 0.26); busy = true;
        if (d.t < 1) continue;
        jolt = 1;
        for (let i = 0; i < 26; i++) for (const s of [-1, 1]) sparks.push({x: s * 172, y: 0, vx: s * (Math.random() * 5 - 1), vy: 1 - Math.random() * 5, life: 1});
      }
      g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2 + (Math.random() - 0.5) * jolt * 5, h / 2 + (Math.random() - 0.5) * jolt * 5); g.scale(k, k);
      // The rack it sits in.
      for (const s of [-1, 1]) { const q = g.createLinearGradient(s * 128 - 9, 0, s * 128 + 9, 0); q.addColorStop(0, '#0c0b0a'); q.addColorStop(0.5, '#3a362e'); q.addColorStop(1, '#0c0b0a'); g.fillStyle = q; g.fillRect(s * 128 - 8, 4, 16, 200); g.beginPath(); g.roundRect(s * 128 - 12, 2, 24, 9, 3); g.fill(); }
      const load = discs.current.reduce((a, d) => a + d.w, 0); drawBarbell(g, discs.current, metalOf(c), Math.min(1, Math.max(0, (load - 45) / 150)) * 7);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineWidth = 1.4;
      sparks = sparks.filter((s) => (s.life -= dt * 2.4) > 0);
      for (const s of sparks) { s.x += s.vx * f; s.y += s.vy * f; s.vy += 0.22 * f; g.strokeStyle = `rgba(255,${120 + 110 * s.life},${60 * s.life},${s.life})`; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 1.7, s.y - s.vy * 1.7); g.stroke(); }
      g.restore(); jolt = Math.max(0, jolt - dt * 5);
      raf = busy || sparks.length || jolt ? requestAnimationFrame(paint) : 0;
    };
    const start = () => { if (raf) return; last = 0; raf = requestAnimationFrame(paint); };
    redraw.current = start;
    // It only draws when something changes: a plate, its size, or the site's color.
    const sizes = new ResizeObserver(start), color = new MutationObserver(start);
    sizes.observe(c); color.observe(document.documentElement, {attributes: true});
    return () => { cancelAnimationFrame(raf); sizes.disconnect(); color.disconnect(); };
  }, []);

  useEffect(() => { discs.current = side; redraw.current(); }, [side]);

  const add = (w: number) => {
    const disc = {w, t: reduced ? 1 : 0, id: ids.current++};
    setSide((now) => (fits(now, w) ? [...now, disc] : now));
  };
  const close = useCallback(() => { setLifting(false); requestAnimationFrame(() => go.current?.focus({preventScroll: true})); }, []);
  const attempt = () => { document.fonts.load('400 50px "Ferrolith Worn"', 'PR ATTEMPT').catch(() => []).then(() => setLifting(true)); };

  return (
    <section id="pr" className="pr">
      <div className="wrap">
        <Title lines={pr.heading} />
        <Plate>
          <div className="top">
            <div>
              <Tag>{pr.lift}</Tag>
              <p className="load shine" aria-live="polite">{lb(total)}</p>
            </div>
            <p className="best">
              {pr.bestLabel}
              <b>{lb(pr.best)}</b>
            </p>
          </div>
          <canvas ref={canvas} className="bar" role="img" aria-label={`${pr.barLabel}: ${lb(total)}`} />
          <div className="add" role="group" aria-label={pr.addLabel}>
            {pr.plates.map((w) => (
              <button key={w} type="button" disabled={!fits(side, w)} aria-label={`${lb(w)}, ${pr.each}`} onClick={() => add(w)}>
                {w}
              </button>
            ))}
            <button type="button" className="off" disabled={!side.length} onClick={() => setSide((now) => now.slice(0, -1))}>
              {pr.takeOff}
            </button>
          </div>
          <div className="go">
            <button ref={go} type="button" className="btn" disabled={total <= pr.best} onClick={attempt}>
              <Bolt />
              {pr.go}
              <Bolt />
            </button>
            <p>{total > pr.best ? pr.over.replace('#', lb(total - pr.best)) : pr.under.replace('#', lb(pr.best))}</p>
          </div>
        </Plate>
      </div>
      {lifting && <Attempt load={total} discs={side} reduced={reduced} onClose={close} />}
    </section>
  );
}
