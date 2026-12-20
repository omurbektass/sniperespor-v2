// Giriş bölümü: 7 sn'de bir oyun slaytı değişir. Süre, ilerleme çubuğunun CSS
// animasyonuyla tutulur; böylece duraklatma (sekme gizli / bölüm ekran dışı)
// çubuğu ve sayacı birlikte dondurur.

const hero = document.getElementById('giris');

if (hero) {
  const slides = Array.from(hero.querySelectorAll<HTMLElement>('.slide'));
  const dots = Array.from(hero.querySelectorAll<HTMLButtonElement>('.dot'));
  const fill = hero.querySelector<HTMLElement>('.progress-fill');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const saveData = conn?.saveData === true;

  // Video sadece: hareket azaltılmamışsa, veri tasarrufu kapalıysa ve ekran ≥768px ise.
  const videoAllowed = () => !reduce.matches && !saveData && window.innerWidth >= 768;

  let current = Math.max(0, slides.findIndex((s) => s.classList.contains('is-active')));
  let visible = true;
  let engaged = false; // fare üstünde veya klavye odağı içeride (WCAG 2.2.2)

  const videoOf = (i: number) => slides[i]?.querySelector<HTMLVideoElement>('video') ?? null;

  function loadVideo(v: HTMLVideoElement) {
    if (v.dataset.loaded) return;
    v.querySelectorAll<HTMLSourceElement>('source[data-src]').forEach((s) => {
      s.src = s.dataset.src!;
    });
    v.dataset.loaded = '1';
    v.muted = true;
    v.load();
  }

  function syncVideos() {
    const run = visible && !document.hidden && videoAllowed();
    slides.forEach((_, i) => {
      const v = videoOf(i);
      if (!v) return;
      if (i === current && run) {
        loadVideo(v);
        v.play().catch(() => { /* klip yoksa veya engellendiyse poster kalır */ });
      } else if (!v.paused) {
        v.pause();
      }
    });
  }

  function restartProgress() {
    if (!fill) return;
    fill.classList.remove('is-running');
    if (reduce.matches) return;
    void fill.offsetWidth; // animasyonu baştan başlat
    fill.classList.add('is-running');
  }

  function updatePaused() {
    hero!.classList.toggle('is-paused', !visible || document.hidden || engaged);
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

  fill?.addEventListener('animationend', () => {
    if (!reduce.matches) go(current + 1);
  });

  dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.index))));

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

  hero.addEventListener('mouseenter', () => { engaged = true; updatePaused(); });
  hero.addEventListener('mouseleave', () => { engaged = hero.matches(':focus-within'); updatePaused(); });
  hero.addEventListener('focusin', () => { engaged = true; updatePaused(); });
  hero.addEventListener('focusout', (e) => {
    if (e.relatedTarget instanceof Node && hero.contains(e.relatedTarget)) return;
    engaged = hero.matches(':hover');
    updatePaused();
  });

  document.addEventListener('visibilitychange', updatePaused);
  reduce.addEventListener('change', () => { restartProgress(); syncVideos(); });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(syncVideos, 200);
  });

  restartProgress();
  updatePaused();
}
