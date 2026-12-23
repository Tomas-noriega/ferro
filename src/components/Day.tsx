import {day} from '../content';
import {Title} from './Metal';

export function Day() {
  return (
    <section id="day">
      <div className="wrap">
        <Title lines={day.heading} />
        <ol className="day">
          {day.items.map((item) => (
            <li key={item.at}>
              <time className="shine">{item.at}</time>
              <b>{item.label}</b>
              <span>{item.benefit}</span>
            </li>
          ))}
        </ol>
        <p className="eg">{day.note}</p>
      </div>
    </section>
  );
}
