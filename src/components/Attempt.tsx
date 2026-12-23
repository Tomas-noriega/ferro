import {useEffect, useRef, useState} from 'react';
import {brand, pr} from '../content';
import {drawBarbell, fit, metalOf, type Disc} from '../lib/barbell';
import {Forge, Molten} from '../lib/forge';
import {Cta} from './Metal';

type Scene = 'intro' | 'lift' | 'locked' | 'fail' | 'hit' | 'card';
/** How long the bar stays locked out before the PR lands, in seconds. */
const LOCKOUT = 1.1;
/** Then the lift fades to dark and the forge fades up out of it, the way the PR attempt comes in. */
const DARK = 0.2, UP = 0.3;
/** Phones that can buzz do, once the page has been touched. */
const buzz = (pattern: number | number[]) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern); };

/** The whole attempt, full screen: the app's PR ATTEMPT, a bar you hold to press, then the app's PR HIT and its card. */
export function Attempt({load, discs, reduced, onClose}: {load: number; discs: Disc[]; reduced: boolean; onClose: () => void}) {
  const box = useRef<HTMLDialogElement>(null);
  const full = useRef<HTMLCanvasElement>(null);
  const art = useRef<HTMLCanvasElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const hold = useRef<HTMLButtonElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const down = useRef(false);
  const skip = useRef(() => {});
  const [scene, setScene] = useState<Scene>('intro');
  const [cue, setCue] = useState<readonly string[]>(['', '']);
  const [pressed, setPressed] = useState(false);
  const [stamped, setStamped] = useState(false);
  const press = (on: boolean) => { down.current = on; setPressed(on); };

  useEffect(() => {
    const dialog = box.current!, page = document.documentElement, g = full.current!.getContext('2d')!, metal = metalOf(dialog);
    dialog.showModal(); page.style.overflow = 'hidden';
    const over = load - pr.best, heavy = load > pr.max, molten = new Molten();
    let now: Scene = 'intro', t = 0, p = 0, stuck = 0, stamp = 0, last = performance.now(), raf = 0, slow = 0, sharp = 1.5, forge = new Forge(), said: readonly string[] = [];
    const to = (next: Scene) => { now = next; t = 0; setScene(next); };
    const say = (words: readonly string[]) => { if (words !== said) { said = words; setCue(words); } };
    const card = () => { if (now === 'card') return; forge = new Forge({blows: reduced ? 1 : 3}); if (reduced) forge.still(); to('card'); };
    skip.current = card;

    const hit = () => {
      forge = new Forge({blows: 2, speed: 1.75, epic: true, onStrike: (final) => {
        buzz(final ? [60, 40, 90] : 30); if (!final) return;
        stamp = t; setStamped(true);
        if (!reduced) flash.current?.animate([{opacity: 1}, {opacity: 0}], {duration: 550, easing: 'ease-out'});
      }});
      to('hit'); if (reduced) forge.still();
    };

    const lift = (w: number, h: number, dt: number, at: number) => {
      const grinding = p > 0.38 && p < 0.68;
      if (now === 'lift') {
        if (down.current) {
          if (grinding) stuck += dt;
          p += dt * (!grinding ? 0.95 : heavy && p > 0.5 ? 0 : 0.3 / (1 + over / 35)); say(grinding ? pr.cues.grind : p >= 0.68 ? pr.cues.finish : pr.cues.drive);
          if (heavy && stuck > 2.4) { down.current = false; buzz(120); say(pr.cues.fail); to('fail'); }
        } else { p = Math.max(0, p - dt * 0.55); if (p > 0) say(pr.cues.drop); }
        if (p >= 1) { p = 1; buzz(40); say(pr.cues.locked); to('locked'); }
      } else if (now === 'fail') { p = Math.max(0, p - dt * 1.3); if (t > 2.4) { onClose(); return; } }
      // Locked out: it stays up there for a beat, then the PR comes in.
      else if (now === 'locked' && t > LOCKOUT) { hit(); return; }
      const held = now === 'locked', locked = held || now === 'hit', strain = locked ? 0 : down.current ? (grinding ? 1 : 0.25) : 0, k = Math.min(w / 600, h / 420), low = h * 0.68, high = h * 0.42;
      // At the top the bar whips a little and settles.
      const whip = held && !reduced ? Math.exp(-t * 5) * Math.cos(t * 26) : 0, y = low + (high - low) * p - whip * 5 * k, light = locked ? 0.3 + (held ? 0.5 * Math.exp(-t * 3) : 0) : 0.16 + 0.3 * strain;
      const glow = g.createRadialGradient(w / 2, y, 0, w / 2, y, Math.max(w * 0.55, 300)); glow.addColorStop(0, `rgba(255,${90 + 60 * p},20,${light})`); glow.addColorStop(1, 'rgba(255,90,20,0)');
      g.fillStyle = '#060505'; g.fillRect(0, 0, w, h); g.fillStyle = glow; g.fillRect(0, 0, w, h);
      for (const s of [-1, 1]) { const x = w / 2 + s * 128 * k, q = g.createLinearGradient(x - 9 * k, 0, x + 9 * k, 0); q.addColorStop(0, '#080706'); q.addColorStop(0.5, '#2a2722'); q.addColorStop(1, '#080706'); g.fillStyle = q; g.fillRect(x - 8 * k, h * 0.36, 16 * k, h); }
      g.setLineDash(locked ? [] : [10, 10]); g.strokeStyle = locked ? metal.hi : metal.accent; g.globalAlpha = locked ? 0.9 : 0.55; g.lineWidth = locked ? 3 : 2; g.beginPath(); g.moveTo(w / 2 - 290 * k, high); g.lineTo(w / 2 + 290 * k, high); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      const shake = reduced ? 0 : strain;
      g.save(); g.translate(w / 2 + Math.sin(at / 17) * shake * 2.6, y + Math.sin(at / 23) * shake * 1.8); g.rotate(Math.sin(at / 160) * shake * 0.012); g.scale(k, k); drawBarbell(g, discs, metal, 5 + Math.min(1, over / 60) * 6 + strain * 5 + whip * 12); g.restore();
    };

    const frame = (at: number) => {
      raf = requestAnimationFrame(frame);
      const gap = at - last, dt = Math.min(0.05, Math.max(0, gap / 1000)); last = at; t += dt;
      // If this device can't keep up, draw a little softer instead of choppier.
      slow = Math.max(0, slow + (gap > 19 && gap < 200 ? 1 : -0.5)); if (slow > 8 && sharp > 1) { sharp = Math.max(1, sharp - 0.25); slow = 0; }
      const [w, h] = fit(g, sharp);
      if (now === 'intro') { molten.draw(g, w, h, reduced ? 1.7 : t); if (t > Molten.length + 0.25) { say([`${load} lb`, pr.cues.start]); to('lift'); } return; }
      if (now === 'lift' || now === 'locked' || now === 'fail') { lift(w, h, dt, at); return; }
      if (now === 'hit' && t < DARK && !reduced) { forge.step(dt); lift(w, h, dt, at); g.fillStyle = `rgba(0,0,0,${t / DARK})`; g.fillRect(0, 0, w, h); return; }
      if (now === 'hit') {
        const k = Math.min(w / 255, h / 520), glow = g.createRadialGradient(w / 2, h * 0.72, 10, w / 2, h * 0.72, Math.max(h * 0.62, w * 0.4)); glow.addColorStop(0, `rgba(77,26,5,${stamp ? 0.95 : 0.5})`); glow.addColorStop(1, 'rgba(77,26,5,0)');
        g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = glow; g.fillRect(0, 0, w, h); if (!reduced) forge.step(dt);
        g.save(); g.translate(w / 2 - 168 * k, h * 0.7 - 152 * k); g.scale(k, k); forge.draw(g); g.restore();
        if (t < DARK + UP && !reduced) { g.fillStyle = `rgba(0,0,0,${1 - (t - DARK) / UP})`; g.fillRect(0, 0, w, h); }
        if (t > (stamp || (reduced ? 0 : 5)) + 2.7) card();
        return;
      }
      g.fillStyle = '#050404'; g.fillRect(0, 0, w, h);
      const a = art.current?.getContext('2d'); if (!a) return;
      a.setTransform(2, 0, 0, 2, 0, 0); a.clearRect(0, 0, 300, 230); if (!reduced) forge.step(dt); forge.draw(a);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); dialog.close(); page.style.overflow = ''; };
  }, [load, discs, reduced, onClose]);

  useEffect(() => {
    if (scene === 'lift') hold.current?.focus();
    if (scene === 'card') again.current?.focus();
  }, [scene]);

  const set = `${load} LB × 1`;
  return (
    <dialog ref={box} className="prx" aria-label={`${pr.lift}, ${load} lb`} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (scene === 'hit' && !(e.target as Element).closest('button')) skip.current(); }}>
      <canvas ref={full} className="full" />
      {scene !== 'intro' && scene !== 'card' && (
        <p className={scene === 'hit' ? 'cue shine out' : 'cue shine'}>
          {cue[0]}
          <small>{cue[1]}</small>
        </p>
      )}
      <div ref={flash} className="flash" />
      {scene === 'hit' && (
        <div className={stamped ? 'stamp in' : 'stamp'} role="status">
          <div className="hot">
            <u aria-hidden="true">{pr.hit}</u>
            <span className="shine">{pr.hit}</span>
            <i aria-hidden="true">{pr.hit}</i>
          </div>
          <b className="chrome">{set}</b>
          <span className="lift">{pr.lift}</span>
        </div>
      )}
      {scene === 'card' && (
        <div className="done">
          <div className="card">
            <h3 className="shine">{pr.hit}</h3>
            <h4 className="shine">{pr.lift}</h4>
            <b className="chrome">{set}</b>
            <p>{pr.result.replace('#', `${load} lb`).replace('#', `${load - pr.best} lb`)}</p>
            <canvas ref={art} width="600" height="460" />
            <footer>{brand.name}</footer>
          </div>
          <div className="row">
            <Cta />
            <button ref={again} type="button" className="again" onClick={onClose}>
              {pr.again}
            </button>
          </div>
        </div>
      )}
      <button type="button" className="x" onClick={() => (scene === 'hit' ? skip.current() : onClose())}>
        {scene === 'hit' ? pr.skip : pr.close}
      </button>
      {scene === 'lift' && (
        <button
          ref={hold}
          type="button"
          className={pressed ? 'btn hold down' : 'btn hold'}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press(true); }}
          onPointerUp={() => press(false)}
          onPointerCancel={() => press(false)}
          onLostPointerCapture={() => press(false)}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(true); } }}
          onKeyUp={() => press(false)}
          onBlur={() => press(false)}
        >
          {pr.hold}
        </button>
      )}
    </dialog>
  );
}
