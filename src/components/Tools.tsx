import {useState} from 'react';
import {tools} from '../content';
import {body, joint, moves, oneRepMax, outline, platesFor, type Move} from '../lib/guides';
import {Chips, Plate, Tag} from './Metal';

/** One moment of a rep, drawn like the app's guide. */
function Figure({move, end}: {move: Move; end?: boolean}) {
  const p = end ? move.end : move.start, d = Math.hypot(p.shoulder[0] - p.hip[0], p.shoulder[1] - p.hip[1]), c = end ? '#e6e6e6' : '#5c5c5c';
  const arm = [p.shoulder, joint(p.shoulder, p.hand, 15, 1), p.hand].join(' '), [x, y] = p[move.on];
  return (
    <g stroke={c} fill="none">
      <circle cx={p.shoulder[0] + ((p.shoulder[0] - p.hip[0]) / d) * 12.5} cy={p.shoulder[1] + ((p.shoulder[1] - p.hip[1]) / d) * 12.5} r="7" fill={c} stroke="none" />
      <polyline points={[p.hip, joint(p.hip, p.foot, 20, -1), p.foot].join(' ')} strokeWidth="8" />
      <polyline points={[p.shoulder, p.hip].join(' ')} strokeWidth="11" />
      <polyline points={arm} strokeWidth="7.5" stroke="#000" strokeOpacity=".55" />
      <polyline points={arm} strokeWidth="5.5" />
      <circle cx={x} cy={y} r="9" fill="#1f1f1f" strokeWidth="2" />
      <circle cx={x} cy={y} r="2.5" fill={c} stroke="none" />
    </g>
  );
}

function Guide() {
  const {guides} = tools, [id, setId] = useState(guides.lifts[0].id), lift = guides.lifts.find((l) => l.id === id)!, move = moves[id];
  const a = move.start[move.on], b = move.end[move.on], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const head = [[b[0] + u[0] * 5, b[1] + u[1] * 5], [b[0] - u[0] * 4 - u[1] * 5.5, b[1] - u[1] * 4 + u[0] * 5.5], [b[0] - u[0] * 4 + u[1] * 5.5, b[1] - u[1] * 4 - u[0] * 5.5]].join(' ');
  return (
    <Plate>
      <Tag>{guides.title}</Tag>
      <p className="muted">{guides.body}</p>
      <Chips name="guide" label={guides.pick} options={guides.lifts} value={id} onPick={setId} />
      <div key={id} className="drawn" role="img" aria-label={`How the ${lift.name.toLowerCase()} moves and the muscles it works: ${lift.muscles}`}>
        <svg viewBox="0 0 100 100">
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 98H96" stroke="#595959" />
            {move.props?.map((line, i) => <polyline key={i} points={line.join(' ')} stroke="#575757" strokeWidth="4" />)}
            <Figure move={move} />
            <Figure move={move} end />
          </g>
          <path className="path" d={`M${a}L${b}`} strokeWidth="3" strokeDasharray="5 2.5" />
          <polygon className="lit" points={head} />
        </svg>
        <svg viewBox="0 0 160 200">
          {body.map((side, i) => (
            <g key={i} transform={`translate(${i * 80 + 40})`}>
              {[1, -1].map((flip) => (
                <g key={flip} transform={`scale(${flip} 1) translate(-50)`}>
                  <path d={outline} fill="#4d4d4d" />
                  {side.map((m) => <path key={m.name} className={lift.main.includes(m.name) ? 'lit' : lift.helping.includes(m.name) ? 'lit half' : undefined} d={m.d} fill="#858585" stroke="#000" strokeOpacity=".55" strokeWidth=".8" />)}
                </g>
              ))}
              <ellipse cx="0" cy="13" rx="8" ry="10" fill="#858585" />
            </g>
          ))}
        </svg>
      </div>
      <p className="key"><i />{guides.main}<i className="half" />{guides.also}</p>
      <ol key={`${id}-steps`}>{lift.steps.map((s) => <li key={s}>{s}</li>)}</ol>
    </Plate>
  );
}

function Step({label, value, unit, by, min, max, onChange}: {label: string; value: number; unit?: string; by: number; min: number; max: number; onChange: (v: number) => void}) {
  return (
    <div className="dial" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label={`Less: ${label}`} disabled={value <= min} onClick={() => onChange(value - by)}>−</button>
      <b aria-live="polite">{value}{unit && <small> {unit}</small>}</b>
      <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + by)}>+</button>
    </div>
  );
}

function Calculators() {
  const {calc} = tools, [weight, setWeight] = useState(205), [reps, setReps] = useState(5), [share, setShare] = useState('100');
  const top = oneRepMax(weight, reps), max = Math.floor(top / 5 + 1e-9) * 5, load = share === '100' ? max : Math.max(45, Math.round((top * Number(share)) / 100 / 5) * 5), plates = platesFor(load);
  return (
    <Plate>
      <Tag>{calc.title}</Tag>
      <p className="muted">{calc.body}</p>
      <div className="dials">
        <Step label={calc.weight} value={weight} unit="lb" by={5} min={45} max={600} onChange={setWeight} />
        <Step label={calc.reps} value={reps} by={1} min={1} max={10} onChange={setReps} />
      </div>
      <p className="est"><span>{calc.max}</span><b key={max} className="shine">{max} lb</b></p>
      <Chips name="share" label={calc.load} options={calc.shares.map((s) => ({id: s, name: s === '100' ? 'Max' : `${s}%`}))} value={share} onPick={setShare} />
      <div className="sleeve" role="img" aria-label={`${load} pounds: ${plates.join(' + ') || 'just the bar'} on each side`}>
        <i className="shaft" /><i className="collar" />
        {plates.map((p, i) => <i key={`${i}-${p}`} className="lb" data-lb={p} style={{animationDelay: `${i * 0.05}s`}}><span>{p}</span></i>)}
        <i className="tip" />
      </div>
      <p className="sum"><b>{load} lb</b><span>{plates.length ? `${plates.join(' + ')} ${calc.side}` : calc.bar}</span></p>
    </Plate>
  );
}

/** The exercise guides and the calculators, both working. */
export function Tools() {
  return <div className="tools"><Guide /><Calculators /></div>;
}
