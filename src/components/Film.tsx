import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {film} from '../content';
import {Plate, Tag, Title} from './Metal';

/** What filming a set gives you, beside an example of the app's own results. */
export function Film() {
  const bars = useRef<HTMLUListElement>(null);
  const [seen, setSeen] = useState(false);
  const {set, form} = film;
  const fastest = Math.max(...set.speeds);

  // The speed bars fill up when they come on screen. After a refresh the browser goes straight back to them, so they wait
  // until the page has finished loading and runs smoothly: otherwise they'd fill before anyone could see it.
  useEffect(() => {
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      const start = performance.now();
      let last = start, calm = 0;
      const wait = (now: number) => {
        calm = document.readyState === 'complete' && now - last < 120 ? calm + 1 : 0; last = now;
        if (calm > 15 || now - start > 5000) { io.disconnect(); setSeen(true); } else raf = requestAnimationFrame(wait);
      };
      raf = requestAnimationFrame(wait);
    }, {threshold: 0.4});
    io.observe(bars.current!);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <section id="details">
      <div className="wrap film">
        <div>
          <Title lines={film.heading} />
          <ul className="points">
            {film.points.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="read">
          <Plate>
            <Tag>{set.title}</Tag>
            <div className="stats">
              {set.stats.map((s) => (
                <div key={s.label}>
                  <b className="shine">{s.value}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
            <ul ref={bars} className={seen ? 'bars in' : 'bars'}>
              {set.speeds.map((v, i) => (
                <li key={i}>
                  <span>Rep {i + 1}</span>
                  <div className="track">
                    <i style={{'--w': `${(v / fastest) * 100}%`, '--d': `${i * 0.08}s`} as CSSProperties} />
                  </div>
                  <span>{i === set.speeds.length - 1 ? 'Grind' : `${v.toFixed(2)} m/s`}</span>
                </li>
              ))}
            </ul>
            <p className="eg">{set.note}</p>
          </Plate>
          <Plate>
            <Tag>{form.title}</Tag>
            <ul className="tips">
              {form.tips.map((t) => (
                <li key={t.title}>
                  <b>{t.title}</b>
                  <span className="muted">{t.body}</span>
                </li>
              ))}
            </ul>
          </Plate>
        </div>
      </div>
    </section>
  );
}
