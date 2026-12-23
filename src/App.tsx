import {useCallback, useEffect, useState} from 'react';
import {flushSync} from 'react-dom';
import {Closing, Footer, Header} from './components/Chrome';
import {Coaching} from './components/Coaching';
import type {PickColor} from './components/Colors';
import {Day} from './components/Day';
import {Dive} from './components/Dive';
import {Feed} from './components/Feed';
import {Film} from './components/Film';
import {Founder} from './components/Founder';
import {Hero} from './components/Hero';
import {LoadBar} from './components/LoadBar';
import {LogDemo} from './components/LogDemo';
import {Progress} from './components/Progress';
import {Questions} from './components/Questions';
import {Screens} from './components/Screens';
import {Steps} from './components/Steps';
import {look} from './content';
import {ironEdge} from './lib/ironEdge';

export default function App() {
  const [color, setColor] = useState(look.colors[0]);
  useEffect(() => ironEdge('h1, h2, .logo, .word'), []);

  // The new color spreads over the page from where it was tapped. Older browsers just switch.
  const pick = useCallback<PickColor>((c, x = innerWidth / 2, y = innerHeight / 2) => {
    const root = document.documentElement, paint = () => flushSync(() => { root.dataset.metal = c.toLowerCase(); setColor(c); });
    if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) { paint(); return; }
    root.style.setProperty('--px', `${x}px`); root.style.setProperty('--py', `${y}px`); root.style.setProperty('--pr', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    (document as unknown as {startViewTransition: (f: () => void) => void}).startViewTransition(paint);
  }, []);

  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Steps />
        <Film />
        <Day />
        <Screens />
        <LogDemo />
        <Progress />
        <LoadBar />
        <Feed />
        <Coaching />
        <Dive color={color} onPick={pick} />
        <Questions />
        <Founder />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
