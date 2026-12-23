import {useState} from 'react';
import {coaching, splits} from '../content';
import {STARTER} from '../lib/mySplit';
import {Chips, Plate, Title} from './Metal';
import {MySplit} from './MySplit';

/** Pick a goal and a split and see the week. Nothing is sent anywhere. */
export function Coaching() {
  const [goalIndex, setGoalIndex] = useState(1);
  const [picked, setPicked] = useState('upperLower');
  const [week, setWeek] = useState(STARTER);
  const {mine} = coaching, goal = coaching.goals[goalIndex];
  // Each goal has its own splits; fall back to its second when the picked one isn't offered.
  const splitId = picked === mine.id || goal.splits.includes(picked) ? picked : goal.splits[1];

  return (
    <section id="shop">
      <div className="wrap plan">
        <div>
          <Title lines={coaching.heading} />
          <p className="lead">{coaching.body}</p>
        </div>
        <Plate>
          <Chips name="goal" label={coaching.goalLabel} options={coaching.goals.map((g, i) => ({id: String(i), name: g.name}))} value={String(goalIndex)} onPick={(id) => setGoalIndex(Number(id))} />
          <Chips name="split" label={coaching.splitLabel} options={[...goal.splits.map((id) => ({id, name: splits[id].name})), mine]} value={splitId} onPick={setPicked} />
          <div className="result" aria-live={splitId === mine.id ? 'off' : 'polite'}>
            <h3 className="shine">{goal.name}</h3>
            <p className="muted">{goal.advice}</p>
            {splitId === mine.id ? <MySplit week={week} onChange={setWeek} goal={goal.kind} /> : (
              <ul className="week">
                {splits[splitId].week.map((what, i) => (
                  <li key={i} className={what ? 'on' : undefined}>
                    <span>{coaching.days[i]}</span>
                    <b>{what || coaching.rest}</b>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Plate>
      </div>
    </section>
  );
}
