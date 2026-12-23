/**
 * Browser bars slide in and out while you scroll. Inside apps like Instagram that resizes the window, so anything sized
 * by its height changed at once and the page jumped. `--sv` and `--lv` are 1% of the small and large window heights,
 * measured when the page opens and kept until the window really changes: turned sideways, or resized a lot.
 */
export function steadyHeights() {
  const root = document.documentElement;
  let wide = 0, tall = 0;
  const measure = () => {
    const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;visibility:hidden;width:0;height:100lvh'; root.append(probe);
    const large = probe.offsetHeight; probe.style.height = '100svh'; const small = probe.offsetHeight; probe.remove();
    if (!large || (root.clientWidth === wide && Math.abs(large - tall) < tall * 0.15)) return;
    wide = root.clientWidth; tall = large;
    root.style.setProperty('--lv', `${large / 100}px`); root.style.setProperty('--sv', `${small / 100}px`);
  };
  measure(); addEventListener('resize', measure);
}
