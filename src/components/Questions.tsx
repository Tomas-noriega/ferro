import {useRef, useState, type MouseEvent} from 'react';
import {questions} from '../content';
import {sparks} from '../lib/sparks';
import {Title} from './Metal';

type Point = [number, number];

/** Cuts the slab into pieces that meet where it was hit. Points are percentages of the slab. */
function pieces([x, y]: Point): Point[][] {
  const edge: Point[] = [[0, 0], [22 + Math.random() * 14, 0], [62 + Math.random() * 14, 0], [100, 0], [100, 30 + Math.random() * 40], [100, 100], [66 + Math.random() * 12, 100], [24 + Math.random() * 14, 100], [0, 100], [0, 30 + Math.random() * 40]];
  const ring = edge.map(([a, b]): Point => { const t = 0.35 + Math.random() * 0.25; return [x + (a - x) * t, y + (b - y) * t]; });
  return edge.flatMap((p, i) => { const j = (i + 1) % edge.length; return [[[x, y], ring[i], ring[j]], [ring[i], p, edge[j], ring[j]]] as Point[][]; });
}

function Slab({ask, answer}: {ask: string; answer: string}) {
  const card = useRef<HTMLDivElement>(null), text = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const smash = (e: MouseEvent<HTMLButtonElement>) => {
    const stone = e.currentTarget, b = stone.getBoundingClientRect(), keyed = !e.detail;
    const hit: Point = keyed ? [50, 50] : [Math.max(8, Math.min(92, ((e.clientX - b.left) / b.width) * 100)), Math.max(12, Math.min(88, ((e.clientY - b.top) / b.height) * 100))];
    setOpen(true); if (keyed) setTimeout(() => text.current?.focus(), 0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rubble = document.createElement('div'); rubble.className = 'rubble'; rubble.setAttribute('aria-hidden', 'true');
    for (const shape of pieces(hit)) {
      const bit = document.createElement('div'); bit.className = 'stone'; bit.innerHTML = stone.innerHTML;
      const cx = shape.reduce((s, p) => s + p[0], 0) / shape.length, cy = shape.reduce((s, p) => s + p[1], 0) / shape.length;
      bit.style.clipPath = `polygon(${shape.map(([px, py]) => `${px}% ${py}%`).join(',')})`; bit.style.transformOrigin = `${cx}% ${cy}%`; rubble.append(bit);
      const dx = (cx - hit[0]) * (1.1 + Math.random()), dy = (cy - hit[1]) * 0.7 - 20 - Math.random() * 45, spin = (Math.random() - 0.5) * 200;
      bit.animate([
        {transform: 'none', opacity: 1, easing: 'ease-out'},
        // The cracks show for a moment before it lets go.
        {transform: `translate(${dx * 0.05}px,${(cy - hit[1]) * 0.05}px)`, opacity: 1, offset: 0.13, easing: 'cubic-bezier(.1,.7,.5,1)'},
        {transform: `translate(${dx * 0.8}px,${dy}px) rotate(${spin * 0.4}deg)`, opacity: 1, offset: 0.42, easing: 'cubic-bezier(.5,0,.9,.6)'},
        {transform: `translate(${dx * 1.5}px,${dy + 330}px) rotate(${spin}deg)`, opacity: 0},
      ], {duration: 950 + Math.random() * 250, fill: 'forwards'});
    }
    card.current!.append(rubble); card.current!.animate([{translate: '0 0'}, {translate: '-3px 2px'}, {translate: '3px -2px'}, {translate: '0 0'}], 160);
    sparks(b.left + (hit[0] / 100) * b.width, b.top + (hit[1] / 100) * b.height, 16); setTimeout(() => rubble.remove(), 1250);
  };
  return (
    <div ref={card} className="slab">
      <div className="under" aria-hidden={!open}>
        <h3>{ask}</h3>
        <p ref={text} tabIndex={-1}>{answer}</p>
      </div>
      {!open && (
        <button type="button" className="stone" onClick={smash}>
          <span>{ask}</span>
          <small>{questions.hit}</small>
        </button>
      )}
    </div>
  );
}

/** Each answer sits behind a slab of stone. Hit it and it breaks where it was hit. */
export function Questions() {
  return (
    <section id="questions">
      <div className="wrap">
        <Title lines={questions.heading} />
        <p className="lead">{questions.body}</p>
        <div className="slabs">{questions.items.map((q) => <Slab key={q.ask} {...q} />)}</div>
      </div>
    </section>
  );
}
