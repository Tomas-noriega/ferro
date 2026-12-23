import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {app, film, hero, ride} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {mountIcon} from '../lib/icon3d';
import {startRide, type Flight} from '../lib/ride';
import {Cta} from './Metal';

/** Where the icon sits: beside the words on wide screens; on narrow ones, in the gap between the menu bar and the title. */
function placement(mount: HTMLElement) {
  const {innerWidth: w, innerHeight: h} = window;
  if (w > 860) return {x: 0.215, y: 0.035, scale: Math.min(0.98, (w / h) * 0.59)};
  const tall = mount.clientHeight || h, bar = 72;
  const title = mount.parentElement?.querySelector('h1');
  const gap = (title ? title.getBoundingClientRect().top - mount.getBoundingClientRect().top : tall / 2) - bar;
  // At scale 1 the icon is about 0.88 of the shorter side, including its sway.
  return {x: 0, y: (bar + gap / 2) / tall - 0.5, scale: Math.max(0.3, Math.min(1.06, gap / (0.88 * Math.min(w, tall))))};
}

export function Hero() {
  const run = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const flight = useRef<Flight>({e: 0, covered: false, rect: null, away: 0});
  const reduced = useReducedMotion();
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const box = mount.current!;
    let gone = false;
    let dispose: (() => void) | undefined;
    mountIcon(box, {art: hero.art, back: hero.title, reduced, view: () => placement(box), flight: flight.current})
      .then((stop) => {
        if (gone) stop();
        else dispose = stop;
      })
      // No WebGL, or Three.js couldn't load: show the drawing itself.
      .catch(() => {
        if (!gone) setFlat(true);
      });
    return () => {
      gone = true;
      dispose?.();
    };
  }, [reduced]);

  // The ride needs the 3D icon, and is left out for anyone who has asked for less motion.
  const rides = !flat && !reduced;
  const {speeds} = film.set;
  useEffect(() => (rides ? startRide(run.current!, flight.current, film.set.speeds, ride.lastRep) : undefined), [rides]);

  return (
    <div ref={run} className="run">
      <div className="hero">
        <div ref={mount} className="icon" role="img" tabIndex={flat ? undefined : 0} aria-label={hero.artLabel}>
          {flat && <img src={hero.art} alt="" />}
        </div>
        <div className="wrap">
          <h1>
            <span className="chrome">{hero.title[0]} </span>
            <span className="shine">{hero.title[1]}</span>
          </h1>
          <p className="lead">{hero.body}</p>
          <p className="tagline shine">{hero.tagline}</p>
          <div>
            <Cta />
          </div>
          <small>{app.platform}</small>
        </div>
        {rides && <span className="hint" aria-hidden="true">{ride.hint}</span>}
      </div>
      {rides && (
        <div className="layer" aria-hidden="true">
          <div className="stick">
            <div className="view">
              <canvas />
              <div className="hud">
                {['c1', 'c2', 'c3', 'c4'].map((c) => (
                  <i key={c} className={`corner ${c}`} />
                ))}
                <div className="say">
                  {ride.says.map((line, i) => (
                    <p key={line} className={i === ride.says.length - 1 ? 'shine' : 'chrome'}>
                      {line}
                    </p>
                  ))}
                </div>
                <div className="count">
                  <b className="shine" />
                  <span />
                </div>
                <div className="reps">
                  {speeds.map((v, i) => (
                    <i key={i} style={{'--h': (v / Math.max(...speeds)) * 100} as CSSProperties} />
                  ))}
                </div>
                <p className="eg ex">{ride.note}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
