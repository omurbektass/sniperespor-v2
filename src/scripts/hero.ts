import { onSwipe } from './swipe';
// Giriş bölümü: 7 sn'de bir oyun slaytı değişir. Süre, ilerleme çubuğunun CSS
// animasyonuyla tutulur; böylece duraklatma (sekme gizli / bölüm ekran dışı /
// durdur düğmesi) çubuğu ve sayacı birlikte dondurur. Site sahibinin isteğiyle
// işletim sisteminin "hareketi azalt" ayarına bakılmaz; durdur düğmesi vardır.

const hero = document.getElementById('giris');

if (hero) {
  const slides = Array.from(hero.querySelectorAll<HTMLElement>('.slide'));
  const dots = Array.from(hero.querySelectorAll<HTMLButtonElement>('.dot'));
  const fill = hero.querySelector<HTMLElement>('.progress-fill');
  const pauseBtn = hero.querySelector<HTMLButtonElement>('.pause');
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const saveData = conn?.saveData === true;

  // Video her ekranda (telefon dahil) oynar; yalnızca veri tasarrufu açıksa poster kalır.
  // Klipler küçük (0,4–2 MB) ve yalnızca sırası gelince iner.
  const videoAllowed = () => !saveData;

  let current = Math.max(0, slides.findIndex((s) => s.classList.contains('is-active')));
  let visible = true;
  let userPaused = false; // durdur düğmesi (WCAG 2.2.2)

  const videoOf = (i: number) => slides[i]?.querySelector<HTMLVideoElement>('video') ?? null;

  function loadVideo(v: HTMLVideoElement) {
    if (v.dataset.loaded) return;
    v.querySelectorAll<HTMLSourceElement>('source[data-src]').forEach((s) => {
      s.src = s.dataset.src!;
    });
    v.dataset.loaded = '1';
    v.muted = true;
    v.preload = 'auto';
    v.load();
  }

  function syncVideos() {
    const run = visible && !document.hidden && !userPaused && videoAllowed();
    slides.forEach((_, i) => {
      const v = videoOf(i);
      if (!v) return;
      if (i === current && run) {
        loadVideo(v);
        v.muted = true; // iOS: sessiz değilse otomatik oynatmaz
        v.play().catch(() => { /* klip yoksa veya engellendiyse poster kalır */ });
        // Geçiş takılmasın: sıradaki slaytın klibini şimdiden hazırla
        const nv = videoOf((current + 1) % slides.length);
        if (nv) loadVideo(nv);
      } else if (!v.paused) {
        v.pause();
      }
    });
  }

  function restartProgress() {
    if (!fill) return;
    fill.classList.remove('is-running');
    void fill.offsetWidth; // animasyonu baştan başlat
    fill.classList.add('is-running');
  }

  function updatePaused() {
    hero!.classList.toggle('is-paused', !visible || document.hidden || userPaused);
    syncVideos();
  }

  function go(i: number) {
    const next = (i + slides.length) % slides.length;
    if (next !== current) {
      slides[current].classList.remove('is-active');
      slides[current].setAttribute('aria-hidden', 'true');
      dots[current]?.classList.remove('is-active');
      dots[current]?.setAttribute('aria-current', 'false');
      current = next;
      slides[current].classList.add('is-active');
      slides[current].setAttribute('aria-hidden', 'false');
      dots[current]?.classList.add('is-active');
      dots[current]?.setAttribute('aria-current', 'true');
    }
    restartProgress();
    syncVideos();
  }

  fill?.addEventListener('animationend', () => go(current + 1));

  pauseBtn?.addEventListener('click', () => {
    userPaused = !userPaused;
    pauseBtn.setAttribute('aria-pressed', String(userPaused));
    pauseBtn.setAttribute('aria-label', userPaused ? 'Slaytları oynat' : 'Slaytları durdur');
    updatePaused();
  });

  dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.index))));
  // Telefonda parmakla sola/sağa kaydırarak slayt değiştirme
  onSwipe(hero, (d) => go(current + d));

  hero.addEventListener('keydown', (e) => {
    if (!(e.target instanceof HTMLElement) || !e.target.classList.contains('dot')) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    go(current + (e.key === 'ArrowRight' ? 1 : -1));
    dots[current]?.focus();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => { visible = entry.isIntersecting; updatePaused(); },
      { threshold: 0.25 },
    ).observe(hero);
  }


  document.addEventListener('visibilitychange', updatePaused);

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(syncVideos, 200);
  });

  restartProgress();
  updatePaused();
}
