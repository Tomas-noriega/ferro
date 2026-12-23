/** A burst of hot metal sparks at a point on the screen. */
export function sparks(x: number, y: number, count = 22) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'sparks'; box.style.cssText = `left:${x}px;top:${y}px`; document.body.append(box);
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('i'), angle = -Math.PI * Math.random(), far = 50 + Math.random() * 150, dx = Math.cos(angle) * far, dy = Math.sin(angle) * far;
    box.append(spark);
    spark.animate([
      {transform: `rotate(${angle}rad) scaleX(1)`, opacity: 1},
      {transform: `translate(${dx * 0.75}px,${dy}px) rotate(${angle}rad) scaleX(1.2)`, opacity: 1, offset: 0.45, easing: 'ease-in'},
      {transform: `translate(${dx}px,${dy + 130 + Math.random() * 60}px) rotate(${Math.PI / 2}rad) scaleX(.3)`, opacity: 0},
    ], {duration: 600 + Math.random() * 450, easing: 'cubic-bezier(.1,.8,.4,1)', fill: 'forwards'});
  }
  setTimeout(() => box.remove(), 1200);
}

export const center = (el: Element): [number, number] => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
