import {useState} from 'react';
import {look, womanArt} from '../content';
import type {PickColor} from './Colors';
import {Chips, Plate, Title} from './Metal';
import {Tools} from './Tools';

/** The app's levels and colors. Picking a color repaints the whole page, as it does in the app. */
export function Look({color, onPick}: {color: string; onPick: PickColor}) {
  const [level, setLevel] = useState(look.levels[1].name);

  return (
    <section id="app">
      <div className="wrap">
        <Title lines={look.heading} />
        <p className="lead">{look.body}</p>
        <div className="pair" role="img" aria-label={`${level} art from the app: two lifters filming themselves`}>
          {look.levels.map((l) =>
            [l.man, womanArt(l.woman, color)].map((src, i) => (
              <div key={i ? l.woman : l.man} className={`art ${i ? 'right' : 'left'}${l.name === level ? ' on' : ''}`}>
                <img src={src} alt="" loading="lazy" decoding="async" />
              </div>
            )),
          )}
        </div>
        <div className="pick">
          <Chips name="level" label={look.levelLabel} options={look.levels.map((l) => ({id: l.name, name: l.name}))} value={level} onPick={setLevel} />
          <div role="group" aria-label={look.colorLabel}>
            <p className="legend" aria-hidden="true">
              {look.colorLabel}
            </p>
            <div className="swatches">
              {look.colors.map((c) => (
                <button key={c} type="button" data-metal={c.toLowerCase()} aria-pressed={c === color} onClick={(e) => onPick(c, e.clientX || undefined, e.clientY || undefined)}>
                  <i aria-hidden="true" />
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
        <Tools />
        <div className="tiers">
          {[look.free, look.pro].map((tier, i) => (
            <Plate key={tier.title}>
              <h3 className={i ? 'shine' : 'chrome'}>{tier.title}</h3>
              <ul>
                {tier.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Plate>
          ))}
        </div>
      </div>
    </section>
  );
}
