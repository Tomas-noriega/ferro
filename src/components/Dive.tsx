import {useEffect, useRef} from 'react';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {startDive, type Aim} from '../lib/dive';
import {Colors, type PickColor} from './Colors';
import {Look} from './Look';

/** The colors and the levels, joined by a camera move into the gym regular. Left out for anyone who asked for less motion. */
export function Dive({color, onPick}: {color: string; onPick: PickColor}) {
  const box = useRef<HTMLDivElement>(null), aim = useRef<Aim>({on: false, off: 0, card: null});
  const reduced = useReducedMotion();
  useEffect(() => (reduced ? undefined : startDive(box.current!, aim.current)), [reduced]);

  return (
    <div ref={box} className="dive">
      <div className="dive-run">
        <div className="dive-hold">
          <div className="dive-world"><Colors color={color} onPick={onPick} aim={aim.current} /></div>
        </div>
      </div>
      <Look color={color} onPick={onPick} />
      <div className="lens" aria-hidden="true">
        <div className="lens-dark" />
        <div className="lens-her">
          <canvas />
          <canvas />
        </div>
      </div>
    </div>
  );
}
