import {useState} from 'react';
import {coaching} from '../content';
import {cap, check, dayTitle, MUSCLES, PRESETS, same, type GoalKind, type Muscle, type Week} from '../lib/mySplit';

/** Build a week like in the app: tap a day, choose what it trains, and the coach checks the week. */
export function MySplit({week, onChange, goal}: {week: Week; onChange: (week: Week) => void; goal: GoalKind}) {
  const [at, setAt] = useState(0);
  const {mine, days, dayNames} = coaching, day = week[at];
  const put = (to: number, muscles: Muscle[]) => onChange(week.map((d, i) => (i === to ? muscles : d)));
  const toggle = (m: Muscle) => put(at, MUSCLES.filter((x) => (x === m ? !day.includes(m) : day.includes(x))));

  return (
    <div className="own">
      <p className="how-to">{mine.hint}</p>
      <ul className="week">
        {week.map((d, i) => (
          <li key={i} className={`${d.length ? 'on' : ''}${i === at ? ' now' : ''}`}>
            <button type="button" aria-pressed={i === at} aria-label={`${dayNames[i]}: ${dayTitle(d)}`} onClick={() => setAt(i)}>
              <span>{days[i]}</span>
              <b key={d.join()}><span className="s">{dayTitle(d, true)}</span><span className="l">{dayTitle(d)}</span></b>
            </button>
          </li>
        ))}
      </ul>
      <div className="edit" role="group" aria-label={dayNames[at]}>
        <h4>{dayNames[at]}<span>{dayTitle(day)}</span></h4>
        <p>{mine.shortcuts}</p>
        <div className="opts">
          {PRESETS.map((p) => { const on = same(p.muscles, day); return <button key={p.name} type="button" aria-pressed={on} onClick={() => put(at, on ? [] : p.muscles)}>{p.name}</button>; })}
        </div>
        <p>{mine.muscles}</p>
        <div className="opts">
          {MUSCLES.map((m) => <button key={m} type="button" aria-pressed={day.includes(m)} onClick={() => toggle(m)}>{cap(m)}</button>)}
        </div>
        <button type="button" className="rest" aria-pressed={!day.length} onClick={() => put(at, [])}>{mine.rest}</button>
        {day.length > 0 && (
          <>
            <p>{mine.repeat}</p>
            <div className="copy">
              {days.map((name, i) => i !== at && <button key={name} type="button" aria-pressed={same(week[i], day)} aria-label={`${mine.repeat} ${dayNames[i]}`} onClick={() => put(i, same(week[i], day) ? [] : day)}>{name}</button>)}
            </div>
          </>
        )}
      </div>
      <div className="check" aria-live="polite">
        <h4>{mine.check}</h4>
        <ul>{check(week, goal, days).map((c) => <li key={c.text} className={c.ok ? 'ok' : ''}><i aria-hidden="true">{c.ok ? <svg viewBox="0 0 24 24"><path pathLength={1} d="m5 12.500 5 5 9-10.500" /></svg> : '!'}</i>{c.text}</li>)}</ul>
      </div>
      <p className="note">{mine.note}</p>
    </div>
  );
}
