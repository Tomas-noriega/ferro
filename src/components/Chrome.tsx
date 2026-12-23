import {brand, closing, nav} from '../content';
import {Cta, Share, Title} from './Metal';

export function Header() {
  return (
    <header>
      <div className="wrap">
        <a className="logo" href="#top">
          <span className="shine">{brand.name}</span>
        </a>
        <nav aria-label="Primary">
          {nav.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <Share short />
        <Cta short />
      </div>
    </header>
  );
}

export function Closing() {
  return (
    <section className="end">
      <div className="wrap">
        <Title lines={closing.heading} />
        <div className="end-row">
          <Cta />
          <Share />
        </div>
      </div>
      <p className="word" aria-hidden="true">
        <span className="shine">{brand.name}</span>
      </p>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="wrap">
      <span>Made by {brand.founder}</span>
      <span>{brand.dataNote}</span>
    </footer>
  );
}
