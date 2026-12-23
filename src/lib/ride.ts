import {makeGrip, steady} from './grip';

/**
 * The scroll ride under the title: the camera flies into his phone, a set gets filmed on his screen, and the page
 * carries on at "Film a set". It runs backwards too. The flight follows the scroll position; the set doesn't: there, one
 * scroll, swipe or key press is one whole rep, so the bar never stops halfway.
 *
 * On phones and tablets the page is locked while the set is on (lib/grip.ts), so even the quickest flick is a rep.
 */
export type Flight = {
  /** 0 at the title, 1 when his screen fills yours. */
  e: number;
  /** His screen covers the icon, so the icon needn't be drawn. */
  covered: boolean;
  /** Where his screen is inside the icon's canvas: x, y, width, height. Set by icon3d. */
  rect: [number, number, number, number] | null;
  /** How far the icon is turned from facing you, in radians. Set by icon3d. */
  away: number;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The last rep slows down halfway up. */
const grind = (t: number) => (t < 0.35 ? smooth(t / 0.35) * 0.42 : t < 0.75 ? 0.42 + (t - 0.35) * 0.3 : 0.54 + smooth((t - 0.75) / 0.25) * 0.46);
/** The share of each rep spent going down. */
const DOWN = 0.42;
/** Where the set starts, in hundredths of the screen. */
const SET = 198;
/** From here on (of `e`) the camera is on its way in, and the icon can't be turned. */
export const TAKEOFF = 0.004;
/** Seconds the finished set stays put before a scroll can move the page on. */
const REST = 0.8;

export function startRide(run: HTMLElement, flight: Flight, speeds: number[], lastNote: string): () => void {
  const $ = <T extends HTMLElement>(q: string) => run.querySelector<T>(q)!;
  const hero = $('.hero'), icon = $('.icon'), wrap = $('.hero .wrap'), hint = $('.hint'), stick = $('.stick'), view = $('.view'), hud = $('.hud'), count = $('.count'), num = $('.count b'), speed = $('.count span');
  const can = $<HTMLCanvasElement>('.view canvas'), g = can.getContext('2d')!, words = [...run.querySelectorAll<HTMLElement>('.say p')], bars = [...run.querySelectorAll<HTMLElement>('.reps i')], REPS = speeds.length;
  // In hundredths of the screen: how much page each rep gets, and how far the whole ride goes.
  const touch = matchMedia('(pointer: coarse)').matches, STEP = 12, RUN = SET + STEP * REPS + 30;
  let vw = 1, vh = 1, H = 1, total = 1, pos = 0, last = -1, s = 0, drawn = -1, before = 0, full = false, raf = 0, frames = 0;
  let css = {accent: '#ffd60a', hi: '#fff3a0', lo: '#8a6a00', glow: '255 200 40'};

  const size = () => {
    H = hero.offsetHeight; vw = innerWidth; vh = stick.clientHeight || innerHeight; run.style.setProperty('--hero', `${H}px`);
    // Measured with the phone's address bar hidden, so the page doesn't jump when the bar slides away.
    run.style.height = `calc(${H}px + ${RUN} * var(--lv))`; total = run.offsetHeight - vh;
    const d = Math.min(devicePixelRatio || 1, 2); can.width = vw * d; can.height = vh * d; g.setTransform(d, 0, 0, d, 0, 0); last = -1;
  };
  const sizes = new ResizeObserver(size); sizes.observe(stick); sizes.observe(hero); size();

  // Bar height: 0 standing, 1 at the bottom. `s` counts reps, so 2.5 is halfway through the third.
  const depth = (s: number) => { const f = s % 1, n = Math.floor(s); if (s >= REPS) return 0; if (f < DOWN) return smooth(f / DOWN); const u = (f - DOWN) / (1 - DOWN); return 1 - (n === REPS - 1 ? grind(u) : smooth(u)); };
  const drift = (s: number, d: number) => Math.sin(d * Math.PI) * (s % 1 > DOWN ? 1 : -0.6) * (0.04 + Math.floor(Math.min(s, REPS - 0.001)) * 0.012);

  const draw = (find: number, s: number) => {
    const phone = vw <= 860, R = phone ? Math.min(vw * 0.25, vh * 0.125) : Math.min(vh * 0.18, vw * 0.115), cx = vw / 2, top = vh * (phone ? 0.435 : 0.385), drop = vh * (phone ? 0.11 : 0.265);
    const at = (q: number): [number, number] => { const d = depth(q); return [cx + drift(q, d) * R * 4, top + d * drop]; };
    const line = (points: [number, number][]) => { g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
    g.clearRect(0, 0, vw, vh);
    const light = g.createRadialGradient(cx, vh * 0.45, 0, cx, vh * 0.45, Math.max(vw, vh) * 0.7); light.addColorStop(0, `rgb(${css.glow}/.17)`); light.addColorStop(1, `rgb(${css.glow}/0)`); g.fillStyle = light; g.fillRect(0, 0, vw, vh);
    // The gym floor and the rack.
    const floor = top + drop + R; g.fillStyle = 'rgb(0 0 0/.55)'; g.fillRect(0, floor, vw, vh - floor); g.fillStyle = `rgb(${css.glow}/.28)`; g.fillRect(0, floor, vw, 1.5);
    for (const side of [-1, 1]) {
      const x = cx + side * R * 1.75, w = R * 0.17, steel = g.createLinearGradient(x - w, 0, x + w, 0); steel.addColorStop(0, '#0b0b0a'); steel.addColorStop(0.5, '#2a2722'); steel.addColorStop(1, '#0b0b0a');
      g.fillStyle = steel; g.fillRect(x - w / 2, 0, w, floor); g.fillStyle = '#050505'; for (let y = R * 0.3; y < floor; y += R * 0.34) { g.beginPath(); g.arc(x, y, w * 0.17, 0, 7); g.fill(); }
    }
    // The plate, seen from the end of the bar.
    const [x, y] = at(s);
    g.fillStyle = 'rgb(0 0 0/.5)'; g.beginPath(); g.ellipse(x, floor + 6, R * 0.8, R * 0.07, 0, 0, 7); g.fill();
    const disc = (r: number, a: string, b: string) => { const m = g.createLinearGradient(x - r, y - r, x + r, y + r); m.addColorStop(0, a); m.addColorStop(1, b); g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    disc(R, '#4a463d', '#0c0b0a'); disc(R * 0.955, '#1d1b18', '#0f0e0d'); disc(R * 0.86, '#0c0b0a', '#33302a'); disc(R * 0.83, '#24211d', '#121110');
    g.strokeStyle = css.accent; g.lineWidth = R * 0.035; g.globalAlpha = 0.85; g.beginPath(); g.arc(x, y, R * 0.66, 0, 7); g.stroke(); g.globalAlpha = 1;
    disc(R * 0.4, '#5a554b', '#14120f'); disc(R * 0.36, '#1c1a17', '#2c2923'); disc(R * 0.17, css.hi, css.lo); disc(R * 0.11, '#3a362e', '#0a0a09');
    g.fillStyle = '#080807'; for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.3; g.beginPath(); g.arc(x + Math.cos(a) * R * 0.27, y + Math.sin(a) * R * 0.27, R * 0.026, 0, 7); g.fill(); }
    // The bar path: this rep bright, the ones before it faint.
    const now = Math.max(0, Math.ceil(s) - 1); g.lineCap = g.lineJoin = 'round';
    for (let k = 0; k <= now; k++) {
      const end = Math.min(s, k + 0.9999), on = k === now; if (end <= k) continue;
      g.strokeStyle = on ? css.hi : css.accent; g.globalAlpha = on ? 1 : 0.3; g.lineWidth = on ? 5 : 2.5; g.shadowColor = css.accent; g.shadowBlur = on ? 16 : 0;
      line(Array.from({length: 45}, (_, i) => at(k + ((end - k) * i) / 44)));
    }
    g.shadowBlur = 0;
    // It finds the plate and locks on.
    const lock = smooth(find), r = R * (phone ? 1.5 - 0.38 * lock : 1.9 - 0.78 * lock), arm = r * 0.34; g.strokeStyle = find >= 1 ? css.hi : css.accent; g.globalAlpha = clamp(find * 3); g.lineWidth = 3.5;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) line([[x + a * r, y + b * (r - arm)], [x + a * r, y + b * r], [x + a * (r - arm), y + b * r]]);
    g.globalAlpha = 1;
  };

  // While a set is on, the page is held at the last whole rep, `held`, and each scroll asks for the next one.
  const seconds = (rep: number) => (rep === REPS - 1 ? 2.1 : 1.05 + rep * 0.06);
  // `bar`: the scroll bar or a link has the page, so leave it alone.
  let held: number | null = null, leaving = 0, was: number | null = null, wheelAt = 0, wheelBy = 0, touchY = 0, touched = 0, rested = 0, lastY = 0, bar = false;
  const skipped = () => Math.max(0, H - vh);
  /** The page's scroll position at a rep. */
  const stop = (rep: number) => scrollY + run.getBoundingClientRect().top + skipped() + ((SET + STEP * rep) / RUN) * (total - skipped());
  const repHere = () => (((-run.getBoundingClientRect().top - skipped()) / (total - skipped())) * RUN - SET) / STEP;
  /**
   * Asks for a rep forward or back. False when the set is over, so the page scrolls on by itself. The page only leaves once
   * the last rep has finished and had a moment to be looked at, and only for a new scroll, not one that's still going.
   */
  const ask = (way: number, anew = true): boolean => {
    if (held === null) return false;
    if (touch) {
      // Quick flicks add up: the bar speeds up to keep pace.
      if (held + way >= 0 && held + way <= REPS) { held += way; return true; }
      // The next swipe after the set moves on to the next section, or back out to the title.
      if (s === held && rested > 0.35) { if (way < 0) fly(-1); else { held = null; leaving = 1; grip.glide(() => scrollY + run.getBoundingClientRect().bottom, 1.1, () => { leaving = 0; was = null; grip.free(); }); } }
      return true;
    }
    if (held + way < 0 || held + way > REPS) { if (!anew || s !== held || rested < REST) return true; held = null; leaving = way; return false; }
    if (Math.abs(held - s) < 0.45) held += way;
    return true;
  };
  const grip = makeGrip((way) => ask(way), true);
  /** One swipe on the title flies the camera all the way in, and one swipe back flies it out again. */
  const fly = (way: number) => {
    held = null; leaving = way;
    grip.glide(() => (way > 0 ? stop(0) : scrollY + run.getBoundingClientRect().top), way > 0 ? 3.6 : 2.8, () => {
      leaving = 0; was = null; if (way > 0) { held = was = 0; if (touch) { grip.hold(stop(0)); return; } } grip.free();
    }, steady);
  };
  const hold = () => {
    grip.tick();
    const x = repHere(), from = was; was = x;
    if (bar || (leaving && grip.on())) return;
    const y = -run.getBoundingClientRect().top, moved = y - lastY; lastY = y;
    if (held === null && from !== null && y > 4 && x < -0.02 && Math.abs(moved) > 1 && Math.abs(moved) < vh) { fly(Math.sign(moved)); return; }
    if (held === null) {
      if (leaving) { if (x > REPS + 0.05 || x < -0.05) leaving = 0; else if ((leaving > 0 && x < REPS - 0.3) || (leaving < 0 && x > 0.3)) { held = leaving > 0 ? REPS : 0; leaving = 0; } }
      else if (from === null) { if (x >= 0 && x <= REPS) held = Math.round(x); }
      else if (from < 0 && x >= 0 && x < REPS + (touch ? 20 : 6)) held = 0;
      else if (from > REPS && x <= REPS && x > (touch ? -20 : -6)) held = REPS;
    }
    if (touch) { if (held !== null) { grip.hold(stop(held)); was = held; } return; }
    if (held !== null && Math.abs(x - held) * STEP * vh > 100) { scrollTo(0, stop(held)); was = held; }
  };
  const events = new AbortController(), {signal} = events;
  if (!touch) run.addEventListener('wheel', (e) => {
    // A trackpad keeps sending its fading glide after your fingers lift: that's still the same scroll.
    const now = e.timeStamp, by = Math.abs(e.deltaY), anew = now - wheelAt > 140 || by > wheelBy * 1.5 + 6, fresh = anew || (by >= wheelBy && by >= 50); wheelAt = now; wheelBy = by;
    if (held === null || e.ctrlKey || by < 1) return;
    if (!fresh || ask(Math.sign(e.deltaY), anew)) { if (e.cancelable) e.preventDefault(); }
  }, {passive: false, signal});
  if (!touch) run.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; touched = e.touches.length > 1 ? 2 : 0; }, {passive: true, signal});
  if (!touch) run.addEventListener('touchmove', (e) => {
    // A swipe that brings you into the set isn't a rep yet.
    if (held === null) { touched ||= 1; return; }
    if (touched === 2) return;
    const by = touchY - e.touches[0].clientY;
    if (!touched && Math.abs(by) > 4) { if (!ask(Math.sign(by))) { touched = 2; return; } touched = 1; }
    if (e.cancelable) e.preventDefault();
  }, {passive: false, signal});
  addEventListener('keydown', (e) => {
    const way = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) || e.key === ' ' ? -1 : 0;
    if (e.key === 'Home' || e.key === 'End') jump();
    else if (!touch && way && held !== null && !(e.target as Element).closest?.('a,button,input,dialog') && ask(way, !e.repeat)) e.preventDefault();
  }, {signal});
  // Menu links, tabbing to something else and dragging the scroll bar all go where they like.
  const jump = () => { grip.free(); held = null; leaving = 0; bar = true; setTimeout(() => { bar = false; was = null; }, 400); };
  addEventListener('click', (e) => { if ((e.target as Element).closest?.('a[href^="#"]')) jump(); }, {capture: true, signal});
  addEventListener('focusin', (e) => { if (!run.contains(e.target as Node) && !(e.target as Element).closest('header')) jump(); }, {signal});
  addEventListener('pointerdown', (e) => { bar = e.pointerType === 'mouse' && e.clientX >= document.documentElement.clientWidth; if (bar) { held = null; leaving = 0; } }, {signal});
  addEventListener('pointerup', () => { if (bar) { bar = false; was = null; } }, {signal});

  const frame = (now = 0) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - before) / 1000)); before = now;
    hold();
    const box = run.getBoundingClientRect(), skip = skipped(), goal = touch && held !== null ? (SET + STEP * held) / RUN : clamp((-box.top - skip) / (total - skip));
    if (box.bottom < -50 && pos === goal) { flight.covered = true; return; }
    // Spun round, the icon turns back to face you before the camera flies in. The page stays pinned, so it only waits a moment.
    const front = 1 - span(flight.away, 0.6, 1), next = goal > pos && box.bottom > 0 ? Math.max(pos, Math.min(goal, (6 + 149 * (0.08 + 0.92 * front)) / RUN + (front === 1 ? 1 : 0))) : goal;
    pos += (next - pos) * 0.16; if (Math.abs(goal - pos) < 0.0002) pos = goal;
    // The color can change further down the page.
    if (frames++ % 40 === 0) { const c = getComputedStyle(run), v = (n: string, d: string) => c.getPropertyValue(n).trim() || d, next = {accent: v('--accent', css.accent), hi: v('--hi', css.hi), lo: v('--lo', css.lo), glow: v('--glow', css.glow)}; if (next.accent !== css.accent) last = -1; css = next; }
    const at = pos * RUN, zoom = span(at, 6, 155), out = 1 - span(zoom, 0.02, 0.3);
    flight.e = zoom < 0.5 ? 2 * zoom * zoom : 1 - (2 - 2 * zoom) ** 2 / 2; flight.covered = zoom >= 1; icon.style.visibility = zoom >= 1 ? 'hidden' : ''; // It would peek out behind the iPhone's clock.
    // Until the camera sets off, the icon can still be turned.
    run.classList.toggle('gone', zoom > 0.5); icon.style.pointerEvents = flight.e > TAKEOFF ? 'none' : '';
    hero.style.setProperty('--shade', String(out)); wrap.style.opacity = String(out);
    // On narrow screens the icon is placed by the title, so the title only fades there.
    wrap.style.transform = vw > 860 && out < 1 ? `translate3d(${(out - 1) * 60}px,0,0)` : ''; hint.style.opacity = pos > 0.005 ? '0' : '1';
    // Reps play out at their own pace, always to the end.
    const want = held ?? Math.min(REPS, Math.max(0, Math.round(repHere()))), gap = want - s; rested = gap ? 0 : rested + dt;
    if (gap) { const pace = Math.max(1, Math.abs(gap)) * (gap < 0 ? 1.8 : 1) / seconds(Math.min(REPS - 1, Math.floor(gap > 0 ? s : s - 0.001))); s = Math.abs(gap) <= pace * dt ? want : s + Math.sign(gap) * pace * dt; }
    if (zoom < 0.04 || (!flight.rect && !flight.covered)) { view.style.visibility = 'hidden'; return; }
    view.style.visibility = 'visible';
    if (!flight.covered && flight.rect) {
      // Fit the filmed view inside his screen, whatever shape yours is, until it is full size.
      const m = icon.getBoundingClientRect(), t = stick.getBoundingClientRect(), [rx, ry, w, h] = flight.rect, x = rx + m.left - t.left, y = ry + m.top - t.top, k = Math.min(1, Math.max(w / vw, h / vh));
      const tx = k < 1 ? x + w / 2 - (vw * k) / 2 : 0, ty = k < 1 ? y + h / 2 - (vh * k) / 2 : 0, cut = (v: number) => `${Math.max(0, v / k)}px`;
      view.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${k})`; view.style.clipPath = `inset(${cut(y - ty)} ${cut(tx + vw * k - x - w)} ${cut(ty + vh * k - y - h)} ${cut(x - tx)} round ${(h * 0.1) / k}px)`;
      view.style.opacity = String(smooth(span(zoom, 0.06, 0.4))); full = false;
    } else if (!full) { view.style.transform = view.style.clipPath = 'none'; view.style.opacity = '1'; full = true; }
    if (Math.abs(pos - last) < 1e-5 && s === drawn) return; last = pos; drawn = s;
    const n = Math.max(0, Math.ceil(s) - 1), up = s % 1 > DOWN || s % 1 === 0, word = at < 200 && !s ? 0 : s < REPS - 0.9 ? 1 : 2;
    draw(span(at, 155, 193), s); hud.style.opacity = String(smooth(span(at, 133, 163)));
    words.forEach((p, i) => p.classList.toggle('on', i === word && at > 155));
    count.style.opacity = s > 0 ? '1' : '0'; num.textContent = String(n + 1); speed.textContent = !up ? 'on the way down' : `${speeds[n].toFixed(2)} m/s${n === REPS - 1 ? `, ${lastNote}` : ''}`;
    bars.forEach((b, i) => b.style.setProperty('--s', span(s, i + DOWN, i + 1).toFixed(3)));
  };
  frame();
  return () => {
    cancelAnimationFrame(raf); events.abort(); sizes.disconnect(); grip.free(); run.removeAttribute('style'); run.classList.remove('gone'); hero.removeAttribute('style'); wrap.removeAttribute('style'); icon.style.pointerEvents = icon.style.visibility = '';
    flight.e = 0; flight.covered = false;
  };
}
