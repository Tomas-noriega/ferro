import {useEffect, useRef, type MouseEvent} from 'react';
import {colorRows, look, womanArt} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import type {Aim} from '../lib/dive';
import {Title} from './Metal';

export type PickColor = (color: string, x?: number, y?: number) => void;

function Lane({name, row, color, onPick, aim}: {name: string; row: number; color: string; onPick: PickColor; aim?: Aim}) {
  const lane = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), dragged = useRef(false);
  const reduced = useReducedMotion();
  const level = look.levels.find((l) => l.name === name)!;

  // The woman the camera flies into: the one in the site's color if she's in this row, or the gold one.
  const wanted = useRef(0);
  wanted.current = Math.max(0, look.colors.findIndex((c, i) => c === color && i % 2 === 0));

  // Drifts by itself; grab it and throw it, and it slows back down to a drift.
  useEffect(() => {
    const box = lane.current!, strip = track.current!, cruise = reduced ? 0 : row ? 32 : -32;
    let x = 0, v = cruise, raf = 0, last = 0, held: {id: number; at: number; time: number} | null = null, from = 0, over = false, loop = 1;
    const size = new ResizeObserver(() => { loop = (strip.scrollWidth + parseFloat(getComputedStyle(strip).columnGap)) / 2; }); size.observe(strip);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (aim) {
        // Which copy of her is nearest the middle, and how far the row has to go to center her.
        const mid = box.clientWidth / 2, copies = [0, look.colors.length].map((n) => strip.children[wanted.current + n] as HTMLElement), at = (b: HTMLElement) => x + b.offsetLeft + b.offsetWidth / 2 - mid;
        const near = Math.abs(at(copies[0])) < Math.abs(at(copies[1])) ? copies[0] : copies[1]; let to = -at(near); to = ((((to + loop / 2) % loop) + loop) % loop) - loop / 2;
        aim.card = near; aim.off = Math.abs(to);
        if (aim.on) { v = 0; x += to * (1 - Math.exp(-8 * dt)); }
      }
      if (!held && !aim?.on) { const goal = over ? 0 : cruise; v += (goal - v) * (1 - Math.exp(-1.6 * dt)); x += v * dt; }
      x = ((x % loop) - loop) % loop; strip.style.transform = `translateX(${x}px)`;
    };
    const down = (e: globalThis.PointerEvent) => { if (e.button) return; held = {id: e.pointerId, at: e.clientX, time: e.timeStamp}; from = e.clientX; v = 0; dragged.current = false; };
    const move = (e: globalThis.PointerEvent) => {
      if (!held || held.id !== e.pointerId) return; const d = e.clientX - held.at, dt = Math.max(1, e.timeStamp - held.time) / 1000;
      if (!dragged.current && Math.abs(e.clientX - from) > 6) { dragged.current = true; box.setPointerCapture(e.pointerId); box.classList.add('held'); }
      if (dragged.current) { x += d; v = v * 0.4 + (d / dt) * 0.6; } held.at = e.clientX; held.time = e.timeStamp;
    };
    const up = (e: globalThis.PointerEvent) => { if (held && e.timeStamp - held.time > 90) v = 0; held = null; v = Math.max(-2600, Math.min(2600, v)); box.classList.remove('held'); };
    const enter = (e: globalThis.PointerEvent) => { if (e.pointerType === 'mouse') over = true; }, leave = () => { over = false; };
    box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); box.addEventListener('pointerenter', enter); box.addEventListener('pointerleave', leave);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); } }); io.observe(box);
    return () => { cancelAnimationFrame(raf); io.disconnect(); size.disconnect(); box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); box.removeEventListener('pointerenter', enter); box.removeEventListener('pointerleave', leave); };
  }, [reduced, row, aim]);

  const click = (e: MouseEvent, c: string) => { if (dragged.current) { dragged.current = false; return; } onPick(c, e.clientX || undefined, e.clientY || undefined); };
  return (
    <div ref={lane} className="lane toss" onDragStart={(e) => e.preventDefault()}>
      <div ref={track}>
        {[...look.colors, ...look.colors].map((c, i) => {
          const extra = row > 0 || i >= look.colors.length;
          return (
            <button key={i} type="button" data-metal={c.toLowerCase()} aria-pressed={c === color} aria-label={`${c}: paint the site`} aria-hidden={extra || undefined} tabIndex={extra ? -1 : undefined} onClick={(e) => click(e, c)}>
              <span className="art on"><img src={(i + row) % 2 ? level.man : womanArt(level.woman, c)} alt="" draggable={false} loading="lazy" decoding="async" /></span>
              <span className="cap">{c}<i>{c === color ? colorRows.yours : colorRows.tap}</i></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Two rows of lifters to grab and throw. Tapping one paints the whole site in its color. */
export function Colors({color, onPick, aim}: {color: string; onPick: PickColor; aim?: Aim}) {
  return (
    <section id="colors">
      <div className="wrap">
        <Title lines={colorRows.heading} />
        <p className="lead">{colorRows.body}</p>
      </div>
      <div className="drift">
        {colorRows.levels.map((name, row) => <Lane key={name} name={name} row={row} color={color} onPick={onPick} aim={row ? undefined : aim} />)}
      </div>
    </section>
  );
}
