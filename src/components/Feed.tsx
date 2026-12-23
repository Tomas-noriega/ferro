import {useEffect, useRef, useState, type PointerEvent} from 'react';
import {feed} from '../content';
import {center, sparks} from '../lib/sparks';
import {Chips, Plate, Title} from './Metal';

type Kind = (typeof feed.reactions)[number]['id'];
type PR = {lift: string; weight: number; reps: number; before: [number, number]; milestone?: string; weeks: number[]};
type Post = PR & {id: number; who: string; user: string; when: string; mine?: boolean; reacts: Record<string, Kind>};

/** The app's estimated max: the average of the Epley and Brzycki formulas. */
const estimate = (w: number, r: number) => (w * (1 + r / 30) + (w * 36) / (37 - r)) / 2;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Throws a few of the tapped emoji up from its button. */
function burst(el: Element, emoji: string) {
  if (calm()) return;
  const [x, y] = center(el), box = document.createElement('div'); box.className = 'pops'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = `left:${x}px;top:${y}px`; document.body.append(box);
  for (let i = 0; i < 9; i++) {
    const e = document.createElement('i'), dx = (Math.random() - 0.5) * 150, up = 80 + Math.random() * 130, turn = (Math.random() - 0.5) * 90; e.textContent = emoji; box.append(e);
    e.animate([
      {transform: 'scale(.4)', opacity: 1},
      {transform: `translate(${dx * 0.7}px,${-up}px) rotate(${turn}deg) scale(${1 + Math.random() * 0.7})`, opacity: 1, offset: 0.55, easing: 'ease-in'},
      {transform: `translate(${dx}px,${-up + 60}px) rotate(${turn * 1.6}deg) scale(.8)`, opacity: 0},
    ], {duration: 800 + Math.random() * 400, easing: 'cubic-bezier(.1,.8,.4,1)', fill: 'forwards'});
  }
  setTimeout(() => box.remove(), 1300);
}

function Face() {
  return <svg className="face" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15.5" r="6.5" /><path d="M7.5 33c1.4-7.200 6.400-10 12.500-10s11.100 2.800 12.500 10z" /></svg>;
}

/** The lift's best estimated max each week, ending at this PR. */
function Line({pr}: {pr: PR}) {
  const v = [...pr.weeks, estimate(pr.weight, pr.reps)], lo = Math.min(...v), span = Math.max(...v) - lo;
  const pts = v.map((n, i) => [(i / (v.length - 1)) * 292 + 3, 36 * (0.925 - (0.85 * (n - lo)) / span)]), d = pts.map((p) => p.join(',')).join(' ');
  return (
    <>
      <svg className="spark" viewBox="0 0 300 36" aria-hidden="true"><polygon points={`3,36 ${d} 295,36`} /><polyline points={d} pathLength={1} /><circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" /></svg>
      <small>Est. max {Math.round(v[v.length - 1])} lb · last {v.length} weeks</small>
    </>
  );
}

function Lifted({pr}: {pr: PR}) {
  const gain = Math.round(estimate(pr.weight, pr.reps) - estimate(...pr.before));
  return (
    <>
      {pr.milestone && <p className="mile">{pr.milestone}</p>}
      <p className="new">New PR · {pr.lift}</p>
      <p className="load"><b>{pr.weight} LB × {pr.reps}</b><span>+{gain} PR</span></p>
    </>
  );
}

/** The app's feed to play with: throw a PR into it, react to friends, and choose who gets to see it. */
export function Feed() {
  const [posts, setPosts] = useState<Post[]>(feed.posts);
  const [filter, setFilter] = useState('All');
  const [turn, setTurn] = useState(0);
  const [prs, setPrs] = useState(0);
  const [leo, setLeo] = useState<'asking' | 'in' | 'no'>('asking');
  const [touched, setTouched] = useState(false);
  const card = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null);
  const grab = useRef({x: 0, y: 0, dx: 0, at: 0, v: 0, on: false, busy: false}), timers = useRef<number[]>([]), nextId = useRef(100), leoIn = useRef(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
  const pr = feed.mine[turn % feed.mine.length];

  const give = (id: number, who: string, kind: Kind) => {
    setPosts((all) => all.map((p) => (p.id === id ? {...p, reacts: {...p.reacts, [who]: kind}} : p)));
    const el = list.current?.querySelector(`[data-id="${id}"] [data-kind=${kind}]`); if (el) burst(el, feed.reactions.find((r) => r.id === kind)!.emoji);
  };
  /** One reaction each: tapping yours again takes it back, tapping another switches it. */
  const react = (post: Post, kind: Kind, el: Element) => {
    const same = post.reacts.me === kind; if (!same) burst(el, feed.reactions.find((r) => r.id === kind)!.emoji);
    setPosts((all) => all.map((p) => { if (p.id !== post.id) return p; const {me: _, ...rest} = p.reacts; return {...p, reacts: same ? rest : {...rest, me: kind}}; }));
  };

  const land = () => {
    const id = nextId.current++;
    setPosts((all) => [{...pr, id, who: 'You', user: 'you_lifts', when: 'now', mine: true, reacts: {}}, ...all.filter((p) => !p.mine)]);
    setPrs((n) => n + 1); setTurn((n) => n + 1); setFilter('All');
    requestAnimationFrame(() => { const top = list.current?.firstElementChild; if (top) { const b = top.getBoundingClientRect(); sparks(b.left + b.width / 2, b.top + 20, 26); } });
    later(1100, () => give(id, 'jay', 'fire')); later(1900, () => give(id, 'mia', 'strong')); if (leoIn.current) later(2700, () => give(id, 'leo', 'trophy'));
  };
  /** The card flies from wherever it was let go to the top of the feed, then becomes a post. */
  const post = () => {
    const g = grab.current, el = card.current!; if (g.busy) return; setTouched(true);
    if (calm()) { land(); return; }
    g.busy = true;
    // On a phone the feed sits below the card, so the page follows it down.
    const top = list.current!.getBoundingClientRect().top; if (top > innerHeight * 0.6) scrollBy({top: top - 190, behavior: 'smooth'});
    const now = el.style.transform || 'none', a = el.getBoundingClientRect(), b = list.current!.getBoundingClientRect(), base = g.dx;
    const x = base + b.left - a.left + (b.width - a.width) / 2, y = b.top - a.top;
    const fly = el.animate([{transform: now}, {transform: `translate(${(base + x) / 2 + 30}px,${y / 2 - 70}px) rotate(7deg) scale(1.06)`, offset: 0.55, easing: 'ease-in'}, {transform: `translate(${x}px,${y}px) scale(.98)`}], {duration: 520, easing: 'ease-out'});
    fly.onfinish = () => { el.style.transform = ''; g.busy = false; g.dx = 0; land(); el.animate([{transform: 'translateY(40px) scale(.94)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 420, delay: 250, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)'}); };
  };
  const down = (e: PointerEvent<HTMLDivElement>) => { const g = grab.current; if (g.busy || e.button) return; setTouched(true); g.on = true; g.x = e.clientX; g.dx = 0; g.v = 0; g.at = e.timeStamp; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    const g = grab.current; if (!g.on) return; const dx = e.clientX - g.x; g.v = (dx - g.dx) / Math.max(1, e.timeStamp - g.at); g.dx = dx; g.at = e.timeStamp;
    card.current!.style.transform = `translate(${dx}px,${-Math.abs(dx) * 0.06}px) rotate(${dx * 0.035}deg)`;
  };
  const up = (e: PointerEvent) => {
    const g = grab.current; if (!g.on) return; g.on = false;
    if (e.type === 'pointerup' && (Math.abs(g.dx) > 90 || (Math.abs(g.v) > 0.5 && Math.abs(g.dx) > 45))) { post(); return; }
    const from = card.current!.style.transform; card.current!.style.transform = ''; g.dx = 0; if (from && !calm()) card.current!.animate([{transform: from}, {transform: 'none'}], {duration: 450, easing: 'cubic-bezier(.2,1.5,.4,1)'});
  };

  const answer = (yes: boolean) => {
    setLeo(yes ? 'in' : 'no'); leoIn.current = yes; if (!yes) return;
    const mine = posts.find((p) => p.mine); if (mine) later(900, () => give(mine.id, 'leo', 'trophy'));
  };
  const shown = posts.filter((p) => filter === 'All' || p.lift.startsWith(filter)).slice(0, 2);

  return (
    <section id="feed">
      <div className="wrap">
        <Title lines={feed.heading} />
        <p className="lead">{feed.body}</p>
        <div className="share">
          <div className="give">
            <div className="deck">
              <div ref={card} className={touched ? 'toss-me' : 'toss-me hint-me'} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
                <Lifted pr={pr} />
                <Line key={turn} pr={pr} />
                <p className="grip" aria-hidden="true"><i>‹</i>{feed.swipe}<i>›</i></p>
              </div>
            </div>
            <button type="button" className="btn" onClick={post}>{feed.post}</button>
            <div className="ask" aria-live="polite">
              <Face />
              <p><b>Leo</b>{feed.follow[leo]}</p>
              {leo === 'asking' ? <span><button type="button" className="yes" onClick={() => answer(true)}>{feed.approve}</button><button type="button" onClick={() => answer(false)}>{feed.decline}</button></span> : <span><button type="button" onClick={() => { setLeo('asking'); leoIn.current = false; }}>{feed.undo}</button></span>}
            </div>
            <p className="fine">{feed.privacy}</p>
          </div>
          <Plate>
            <div className="week"><p><b key={prs} className="shine">{feed.week.prs + prs}</b>PRs</p><p><b className="shine">{feed.week.sessions}</b>sessions</p><p><b className="shine">{feed.week.streak}</b>week streak</p></div>
            <Chips name="feed" label={feed.filterLabel} options={feed.filters.map((f) => ({id: f, name: f}))} value={filter} onPick={setFilter} />
            <ul ref={list} className="posts">
              {shown.map((p) => (
                <li key={p.id} data-id={p.id} className={p.mine ? 'mine' : ''}>
                  <div className="by"><Face /><p><b>{p.who}</b><small>@{p.user} · {p.when}</small></p></div>
                  <Lifted pr={p} />
                  <Line pr={p} />
                  <div className="reacts" role="group" aria-label={feed.reactLabel}>
                    {feed.reactions.map((r) => {
                      const n = Object.values(p.reacts).filter((k) => k === r.id).length;
                      return <button key={r.id} type="button" data-kind={r.id} aria-label={`${r.name}, ${n}`} aria-pressed={p.reacts.me === r.id} onClick={(e) => react(p, r.id, e.currentTarget)}><span key={n}>{r.emoji}</span>{n > 0 && <b>{n}</b>}</button>;
                    })}
                  </div>
                </li>
              ))}
            </ul>
            <p className="fine">{feed.note}</p>
          </Plate>
        </div>
      </div>
    </section>
  );
}
