/**
 * From "Eight colors" to "Your level": the row brings her to the middle, the camera flies into her picture, and she pulls
 * back into her place in the next section. The page stops once the camera has locked on; one more swipe plays the whole
 * move. Going back up plays it backwards.
 */
import {bake, lookOf} from './bake';
import {makeGrip} from './grip';

export type Aim = {
  /** The row should bring her to the middle. */
  on: boolean;
  /** How far she still is from the middle, in pixels. Set by the row. */
  off: number;
  /** Her card. Set by the row. */
  card: HTMLElement | null;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** In screens of scrolling: the row stops on her by READY, the zoom ends at RUN, and she's in her place by HOME. */
const READY = 0.15, RUN = 1.15, TURN = RUN + 0.25, HOME = RUN + 0.92;
/** Where the page waits, locked on her, and how many seconds the move takes. */
const LOCK = 0.34, MOVE = 3.3;

export function startDive(box: HTMLElement, aim: Aim): () => void {
  const $ = <T extends HTMLElement>(q: string) => box.querySelector<T>(q)!;
  const run = $('.dive-run'), hold = $('.dive-hold'), world = $('.dive-world'), lens = $('.lens'), dark = $('.lens-dark'), her = $('.lens-her'), [from, to] = [...her.querySelectorAll('canvas')];
  let vw = 1, vh = 1, h = 1, S = 1, pos: number | null = null, k = 1, fade = 1, raf = 0, frames = 0, idle = false;

  const size = () => {
    vw = document.documentElement.clientWidth; vh = lens.clientHeight || innerHeight; h = hold.offsetHeight; S = Math.max(vh * 1.15, vw * 0.85);
    // Pinned by its bottom edge, so both rows have been seen before the camera sets off.
    hold.style.top = `${vh - h}px`; run.style.height = `calc(${h}px + ${RUN * 100} * var(--lv))`; her.style.width = her.style.height = `${S}px`;
  };
  const sizes = new ResizeObserver(size); sizes.observe(hold); sizes.observe(lens); size();

  // Paints her again whenever her color or level changes.
  const looks = ['', ''], cans = [from, to]; let shown: HTMLElement | null = null, ready = false;
  const paint = (n: number, art: HTMLElement | null | undefined) => { if (!art) return; const look = lookOf(art); if (looks[n] === look) return; looks[n] = look; if (!n) ready = false; bake(cans[n], art).then(() => { if (!n && looks[0] === look) ready = true; }).catch(() => { looks[n] = ''; }); };
  const place = (x: number, y: number, w: number) => { her.style.transform = `translate3d(${x - w / 2}px,${y - w / 2}px,0) scale(${w / S})`; };

  let was: number | null = null, go = 0, lockedAt = 0, loose = 0;
  const here = () => (vh - h - run.getBoundingClientRect().top) / vh, spot = (p: number) => scrollY + (p - here()) * vh;
  const grip = makeGrip((way) => {
    if (way > 0) go = 1;
    else { go = 0; grip.glide(() => spot(-0.45), 0.8, () => { grip.free(); was = null; }); }
  }, true);
  const lock = () => { grip.hold(spot(LOCK)); lockedAt = performance.now(); go = 0; };
  const steer = () => {
    grip.tick(); const p = here(), from = was; was = p;
    // Menu links and tabbing go where they like.
    if (performance.now() < loose) return;
    if (go && (aim.off < 24 || performance.now() - lockedAt > 900)) { go = 0; grip.glide(() => spot(HOME), MOVE, () => { grip.free(); was = null; }); }
    if (grip.on() || from === null || Math.abs(p - from) > 1.5) return;
    if (from < 0 && p >= 0 && p < HOME) lock();
    else if (from >= HOME - 0.1 && p < HOME - 0.1 && p > LOCK) grip.glide(() => spot(LOCK), MOVE, lock);
  };
  const events = new AbortController(), letGo = () => { grip.free(); go = 0; was = null; loose = performance.now() + 400; };
  addEventListener('click', (e) => { if ((e.target as Element).closest?.('a[href^="#"]')) letGo(); }, {capture: true, signal: events.signal});
  addEventListener('focusin', (e) => { if (grip.on() && !run.contains(e.target as Node) && !(e.target as Element).closest('header')) letGo(); }, {signal: events.signal});

  const frame = () => {
    raf = requestAnimationFrame(frame);
    steer();
    // Locked on, the picture stays put even if a finger is still dragging the page.
    const goal = grip.still() ? LOCK : here();
    if (pos === null || Math.abs(goal - pos) > 4) pos = goal;
    // The camera waits a moment for the row to bring her over.
    const next = goal > pos && pos <= READY + 0.01 && aim.off > 24 ? Math.min(goal, READY) : goal;
    pos += (next - pos) * 0.18; if (Math.abs(goal - pos) < 0.0004) pos = goal;
    aim.on = pos > 0.01 && pos < HOME;
    const back = smooth(span(pos, TURN, HOME));
    fade += ((back < 1 ? 1 : 0) - fade) * 0.2; if (fade < 0.01) fade = 0; if (fade > 0.99) fade = 1;

    const place2 = box.querySelector<HTMLElement>('#app .art.right.on');
    // Her pictures are painted ahead of time, so she's there when the camera sets off.
    if (pos > -3 && pos < HOME + 3 && frames++ % 15 === 0) { paint(0, aim.card?.querySelector('.art')); paint(1, place2); }

    // Another lifter was tapped: until her own picture is painted, her card shows instead of the last one's.
    if (aim.card !== shown) { shown = aim.card; paint(0, shown?.querySelector('.art')); }
    from.style.opacity = ready ? '' : '0';

    // Ready a little early, so there's no hitch as the camera sets off.
    world.style.willChange = pos > -1 && pos < HOME + 1 ? 'transform' : '';
    const z = span(pos, READY, RUN - 0.05), on = z > 0 && (back < 1 || fade > 0);
    if (!on) {
      if (idle) return; idle = true; k = 1; lens.style.visibility = 'hidden'; world.style.transform = world.style.pointerEvents = world.style.opacity = ''; box.classList.remove('away');
      return;
    }
    idle = false; lens.style.visibility = 'visible'; world.style.pointerEvents = grip.still() ? '' : 'none'; box.classList.toggle('away', back < 1 && fade === 1);

    // Where her card is with the zoom taken away.
    const base = hold.getBoundingClientRect(), art = aim.card?.querySelector('.art')?.getBoundingClientRect(), w = world.getBoundingClientRect();
    const cw = art ? art.width / k : 240, cx = art ? base.left + (art.left + art.width / 2 - w.left) / k : vw / 2, cy = art ? base.top + (art.top + art.height / 2 - w.top) / k : vh / 2;
    // The camera aims at the middle of the row, so the page doesn't jump when another card is on its way there.
    const row = aim.card?.closest('.lane')?.getBoundingClientRect(), ox = row ? base.left + (row.left + row.width / 2 - w.left) / k : cx;
    // Behind her the rows wait at normal size: drawing them huge is slow.
    world.style.opacity = z < 0.87 ? '' : '0';
    const mx = vw / 2, my = vh * 0.08 + S / 2, K = S / cw;
    if (z < 1) {
      k = K ** smooth(z); const t = (k - 1) / (K - 1), x = ox + (mx - ox) * t, y = cy + (my - cy) * t;
      // The whole page zooms with her, like a camera moving in.
      world.style.transform = `translate3d(${x - base.left - (ox - base.left) * k}px,${y - base.top - (cy - base.top) * k}px,0) scale(${k})`; place(x + (cx - ox) * k, y, cw * k);
    } else {
      if (k !== 1) { k = 1; world.style.transform = 'translate3d(0,0,0)'; }
      // Still drifting closer while the next section comes up behind her, then back out into her place there.
      const big = S * (1 + 0.07 * span(pos, RUN - 0.05, TURN)), r = place2?.getBoundingClientRect();
      if (!r || !back) place(mx, my, big);
      else { const size = big * (r.width / big) ** back, t = (big - size) / (big - r.width || 1); place(mx + (r.left + r.width / 2 - mx) * (1 - (1 - clamp(t)) ** 2.4), my + (r.top + r.height / 2 - my) * t, size); }
    }
    dark.style.opacity = String(back ? 1 - smooth(span(back, 0, 0.8)) : smooth(span(z, 0.3, 0.85)));
    to.style.opacity = String(smooth(span(z, 0.45, 0.95))); her.style.opacity = String(fade);
  };
  frame();
  return () => { cancelAnimationFrame(raf); events.abort(); grip.free(); sizes.disconnect(); aim.on = false; box.classList.remove('away'); for (const el of [run, hold, world, lens, her]) el.removeAttribute('style'); };
}
