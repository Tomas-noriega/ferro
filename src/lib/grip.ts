/**
 * Holds the page still, so that every swipe is one whole step instead of a bit of scrolling. A page that can't scroll
 * can't be left gliding either, and Safari only hides touches from a page while it glides: that's how quick flicks got lost.
 */
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
/** Sets off at once, keeps an even speed and only slows down to land. For moves that already start gently by themselves. */
export const steady = (t: number) => (t < 0.7 ? t : 0.7 + (t - 0.7) - (t - 0.7) ** 2 / 0.6) / 0.85;

export type Grip = {
  /** The page is held or being moved. */
  on: () => boolean;
  /** Keeps the page at this scroll position. */
  hold: (y: number) => void;
  /** Moves the page there by itself, then calls `done`, or lets go. */
  glide: (to: () => number, seconds: number, done?: () => void, curve?: (t: number) => number) => void;
  free: () => void;
  /** Call at the start of every frame. */
  tick: () => void;
};

/** `step` gets 1 for a swipe on, -1 for a swipe back. `wheel`: scroll wheels, trackpads and arrow keys count as swipes too. */
export function makeGrip(step: (way: number) => void, wheel = false): Grip {
  const root = document.documentElement, phone = matchMedia('(pointer: coarse)').matches;
  let at: number | null = null, trip: {from: number; to: () => number; spent: number; last: number; long: number; done?: () => void; curve: (t: number) => number} | null = null, events: AbortController | null = null;
  let early: number[] = [], x0 = 0, y0 = 0, used = true, wheelAt = 0, wheelBy = 0;

  /** A swipe made while the page is still settling counts as soon as it lands. */
  const swipe = (way: number) => { if (!trip) step(way); else if (trip.spent > trip.long * 0.65) early.push(way); };
  const start = (e: TouchEvent) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; used = e.touches.length > 1; };
  const move = (e: TouchEvent) => {
    if (e.touches.length > 1) { used = true; return; }
    if (e.cancelable) e.preventDefault();
    const dx = e.touches[0].clientX - x0, dy = y0 - e.touches[0].clientY;
    if (used || Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(dx)) return;
    used = true; swipe(Math.sign(dy));
  };
  const roll = (e: WheelEvent) => {
    if (e.ctrlKey) return;
    if (e.cancelable) e.preventDefault();
    // A trackpad keeps sending its fading glide after your fingers lift: that's still the same scroll.
    const now = e.timeStamp, by = Math.abs(e.deltaY), anew = now - wheelAt > 140 || by > wheelBy * 1.5 + 6; wheelAt = now; wheelBy = by;
    if (anew && by >= 1) swipe(Math.sign(e.deltaY));
  };
  const key = (e: KeyboardEvent) => {
    const way = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) || e.key === ' ' ? -1 : 0;
    if (!way || (e.target as Element).closest?.('a,button,input,dialog')) return;
    e.preventDefault(); if (!e.repeat) swipe(way);
  };
  const grab = () => {
    if (events) return;
    events = new AbortController(); const {signal} = events; used = true; wheelAt = performance.now(); wheelBy = 1e4;
    addEventListener('touchstart', start, {passive: true, signal}); addEventListener('touchmove', move, {passive: false, signal});
    if (wheel) { addEventListener('wheel', roll, {passive: false, signal}); addEventListener('keydown', key, {signal}); }
    if (phone) root.classList.add('held');
  };
  const free = () => { at = trip = null; early = []; events?.abort(); events = null; root.classList.remove('held'); };

  return {
    on: () => at !== null || trip !== null, free,
    hold: (y) => { trip = null; at = y; grab(); if (Math.abs(scrollY - y) > 1) scrollTo(0, y); },
    glide: (to, seconds, done, curve = ease) => { early = []; trip = {from: scrollY, to, spent: 0, last: performance.now(), long: seconds * 1000, done, curve}; at = null; grab(); },
    tick: () => {
      if (trip) {
        // On a slow phone the move takes longer instead of skipping ahead.
        const now = performance.now(); trip.spent += Math.min(40, now - trip.last); trip.last = now;
        const t = Math.min(1, trip.spent / trip.long); scrollTo(0, trip.from + (trip.to() - trip.from) * trip.curve(t));
        if (t === 1) { const {done} = trip; trip = null; if (done) done(); else free(); const late = early; early = []; if (at !== null) late.forEach(step); }
      } else if (at !== null && Math.abs(scrollY - at) > 1) scrollTo(0, at);
    },
  };
}
