import {useEffect, useRef} from 'react';
import {progress} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {Plate, Tag, Title} from './Metal';

export function Progress() {
  const {max, streak} = progress;
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  // The chart draws itself, the number climbs and the squares fill in as they scroll up the screen.
  useEffect(() => {
    if (reduced) return;
    const $ = <T extends Element>(q: string) => section.current!.querySelector<T>(q)!;
    const line = $<SVGPathElement>('.line'), dot = $<SVGCircleElement>('circle'), value = $<HTMLElement>('.big'), squares = $<HTMLElement>('.squares');
    const length = line.getTotalLength();
    const seen = (el: Element, from: number, to: number) => Math.min(1, Math.max(0, (innerHeight - el.getBoundingClientRect().top - innerHeight * from) / (innerHeight * (to - from))));
    line.style.strokeDasharray = String(length);
    const climb = () => {
      const t = seen(line.ownerSVGElement!, 0.12, 0.6), p = line.getPointAtLength(length * t);
      line.style.strokeDashoffset = String(length * (1 - t));
      dot.setAttribute('cx', String(p.x));
      dot.setAttribute('cy', String(p.y));
      value.textContent = `${Math.round(max.start + (max.end - max.start) * t)} lb`;
      const lit = seen(squares, 0.08, 0.45) * streak.weeks;
      [...squares.children].forEach((s, i) => s.classList.toggle('off', i >= lit));
    };
    climb();
    addEventListener('scroll', climb, {passive: true});
    addEventListener('resize', climb);
    return () => {
      removeEventListener('scroll', climb);
      removeEventListener('resize', climb);
    };
  }, [reduced, max, streak]);
  return (
    <section id="relaunch" ref={section}>
      <div className="wrap">
        <Title lines={progress.heading} />
        <div className="prog">
          <Plate>
            <Tag>{max.title}</Tag>
            <p className="big shine">{max.end} lb</p>
            <p className="muted">{max.note}</p>
            <svg className="chart" viewBox="0 0 640 250" role="img" aria-label={max.chart}>
              <path className="grid" d="M0 50H640M0 125H640M0 200H640" />
              <path className="line" d="M5 200 62 195 120 180 177 184 235 160 292 150 350 156 407 125 465 112 522 100 580 70 635 50" />
              <circle cx="635" cy="50" r="9" />
              <text y="240">{max.from}</text>
              <text x="640" y="240" textAnchor="end">
                {max.to}
              </text>
            </svg>
          </Plate>
          <Plate>
            <Tag>{streak.title}</Tag>
            <p className="big shine">{streak.weeks} weeks</p>
            <div className="squares" aria-hidden="true">
              {Array.from({length: streak.weeks}, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <p className="eg">{streak.note}</p>
          </Plate>
        </div>
      </div>
    </section>
  );
}
