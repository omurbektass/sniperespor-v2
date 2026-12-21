// Dokunmatik ekranda yatay kaydırmayı algılar: sola kaydırma = sonraki (+1), sağa = önceki (-1).
// Dikey kaydırmalar (sayfayı aşağı-yukarı kaydırmak) yok sayılır.
export function onSwipe(el: HTMLElement, cb: (dir: 1 | -1) => void, ignore?: (t: HTMLElement) => boolean) {
  let x = 0, y = 0, active = false;
  el.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || (ignore && ignore(e.target as HTMLElement))) { active = false; return; }
    x = e.touches[0].clientX; y = e.touches[0].clientY; active = true;
  }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (!active) return;
    active = false;
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) cb(dx < 0 ? 1 : -1);
  }, { passive: true });
}
