import {brand, founder} from '../content';
import {Plate, Title} from './Metal';

/** Why Ferrolith exists, in Tomas's own words. */
export function Founder() {
  return (
    <section id="founder">
      <div className="wrap">
        <Title lines={founder.heading} />
        <Plate>
          <blockquote>{founder.words.map((p) => <p key={p}>{p}</p>)}</blockquote>
          <p className="by-line"><b className="shine">{brand.founder}</b><span>{founder.role}</span></p>
          <p className="socials">{founder.links.map((l) => <a key={l.name} href={l.url} target="_blank" rel="noreferrer">{l.name}</a>)}</p>
        </Plate>
      </div>
    </section>
  );
}
