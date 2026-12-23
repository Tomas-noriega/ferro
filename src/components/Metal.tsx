import {useState, type ReactNode} from 'react';
import {brand, type Heading} from '../content';

/** The app's metal parts (RootView.swift): bolts, riveted plates, the main button. */

export function Bolt() {
  return <i className="bolt" aria-hidden="true" />;
}

export function Plate({children}: {children: ReactNode}) {
  return (
    <div className="plate">
      {['tl', 'tr', 'bl', 'br'].map((corner) => (
        <i key={corner} className={`rivet ${corner}`} aria-hidden="true" />
      ))}
      {children}
    </div>
  );
}

/** A small metal label with a bolt at each end. */
export function Tag({children}: {children: ReactNode}) {
  return (
    <h3 className="tag">
      <Bolt />
      <span className="shine">{children}</span>
      <Bolt />
    </h3>
  );
}

export function Title({lines}: {lines: Heading}) {
  return (
    <h2>
      <span className="chrome">{lines[0]} </span>
      <span className="shine">{lines[1]}</span>
    </h2>
  );
}

/** Points at the App Store once the app is live; until then it opens an email. */
export function Cta({short = false}: {short?: boolean}) {
  return (
    <a className="btn" href={brand.ctaUrl}>
      <Bolt />
      {short ? brand.ctaShort : brand.cta}
      <Bolt />
    </a>
  );
}

/** Opens the phone's own share sheet; where there isn't one, copies the link. */
export function Share({short = false}: {short?: boolean}) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const {title, text, url} = brand.share;
    if (navigator.share) return navigator.share({title, text, url}).catch(() => { /* closed without sharing */ });
    await navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }, () => prompt(brand.share.copy, url));
  };
  return (
    <button type="button" className={short ? 'send-link small' : 'send-link'} aria-label={short ? brand.share.label : undefined} onClick={share}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M7 11H5v10h14V11h-2" /></svg>
      {copied ? <span role="status">{brand.share.copied}</span> : !short && brand.share.label}
    </button>
  );
}

/** A row of metal chips where one is picked. */
export function Chips({name, label, options, value, onPick}: {name: string; label: string; options: {id: string; name: string}[]; value: string; onPick: (id: string) => void}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="chips">
        {options.map((o) => (
          <label key={o.id}>
            <input type="radio" name={name} value={o.id} checked={o.id === value} onChange={() => onPick(o.id)} />
            <span>{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
