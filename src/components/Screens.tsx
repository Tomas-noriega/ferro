import {useRef, useState, type PointerEvent} from 'react';
import {screens} from '../content';
import {Title} from './Metal';

/** Real app screens in a phone you can flip through: tap a name, or swipe the phone. Taken in gold; --art recolors them with the page. */
export function Screens() {
  const [at, setAt] = useState(0), from = useRef<number | null>(null), {items} = screens;
  const go = (i: number) => setAt(Math.max(0, Math.min(items.length - 1, i)));
  const up = (e: PointerEvent) => { if (from.current === null) return; const by = e.clientX - from.current; from.current = null; if (Math.abs(by) > 30) go(at + (by < 0 ? 1 : -1)); };
  return (
    <section id="screens">
      <div className="wrap inside">
        <div>
          <Title lines={screens.heading} />
          <div className="names" role="group" aria-label={screens.label}>
            {items.map((s, i) => (
              <button key={s.title} type="button" aria-pressed={i === at} onClick={() => go(i)}>
                <b>{s.title}</b>
                <span>{s.body}</span>
              </button>
            ))}
          </div>
          <p className="now muted" aria-live="polite">{items[at].body}</p>
        </div>
        <div>
          <div className="phone" onPointerDown={(e) => { from.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerUp={up} onPointerCancel={() => { from.current = null; }} onDragStart={(e) => e.preventDefault()}>
            <div className="glass">
              {items.map((s, i) => (
                <img key={s.title} src={s.src} alt={i === at ? s.alt : ''} aria-hidden={i !== at} width="920" height="2000" loading="lazy" decoding="async" draggable={false} style={{transform: `translateX(${(i - at) * 104}%)`}} />
              ))}
            </div>
          </div>
          <p className="eg">{screens.note}</p>
        </div>
      </div>
    </section>
  );
}
