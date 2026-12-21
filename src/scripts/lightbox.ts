import { onSwipe } from './swipe';
/**
 * Genel lightbox: root içindeki her `[data-lightbox]` bağlantısı (görsel ya da
 * `data-type="video"` ile video) native <dialog> içinde açılır.
 * Esc kapatır, ←/→ aynı root grubunda gezinir, odak dialog
 * içinde kalır ve kapanınca tetikleyiciye döner, gövde kaydırması kilitlenir.
 */
type Item = { href: string; video: boolean; alt: string };

export function initLightbox(root: HTMLElement): void {
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[data-lightbox]'));
  if (!links.length) return;
  const items: Item[] = links.map((a) => ({
    href: a.href,
    video: a.dataset.type === 'video',
    alt: a.querySelector('img')?.alt || a.getAttribute('aria-label') || '',
  }));

  const dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', 'Medya görüntüleyici');
  dlg.innerHTML = `
    <div class="lb-stage"></div>
    <p class="lb-count" aria-live="polite"></p>
    <button type="button" class="lb-btn lb-close" aria-label="Kapat">✕</button>
    <button type="button" class="lb-btn lb-prev" aria-label="Önceki">‹</button>
    <button type="button" class="lb-btn lb-next" aria-label="Sonraki">›</button>`;
  document.body.append(dlg);
  const stage = dlg.querySelector<HTMLElement>('.lb-stage')!;
  const count = dlg.querySelector<HTMLElement>('.lb-count')!;
  const multi = items.length > 1;
  dlg.querySelectorAll<HTMLElement>('.lb-prev, .lb-next').forEach((b) => (b.hidden = !multi));

  let index = 0;
  let opener: HTMLElement | null = null;
  let isOpen = false;

  const show = (i: number) => {
    index = (i + items.length) % items.length;
    const it = items[index];
    stage.textContent = '';
    if (it.video) {
      const v = document.createElement('video');
      v.src = it.href;
      v.controls = true;
      v.playsInline = true;
      v.autoplay = true;
      if (it.alt) v.setAttribute('aria-label', it.alt);
      stage.append(v);
    } else {
      const img = document.createElement('img');
      img.src = it.href;
      img.alt = it.alt;
      stage.append(img);
    }
    count.textContent = multi ? `${index + 1} / ${items.length}` : '';
  };

  const open = (i: number, trigger: HTMLElement) => {
    opener = trigger;
    show(i);
    isOpen = true;
    document.documentElement.classList.add('lb-lock');
    dlg.showModal();
    dlg.querySelector<HTMLElement>('.lb-close')!.focus();
  };

  // Temizlik tek yerde ve tekrar çağrılabilir: bazı gömülü tarayıcılarda
  // dialog 'close' olayı güvenilir gelmiyor, bu yüzden kapatmayı biz yönetiyoruz.
  const cleanup = () => {
    if (!isOpen) return;
    isOpen = false;
    stage.textContent = ''; // videoyu durdurur ve belleği bırakır
    document.documentElement.classList.remove('lb-lock');
    opener?.focus();
  };
  const close = () => {
    if (dlg.open) dlg.close();
    cleanup();
  };
  dlg.addEventListener('close', cleanup);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  dlg.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('.lb-close') || t === dlg || t === stage) close();
    else if (t.closest('.lb-prev')) show(index - 1);
    else if (t.closest('.lb-next')) show(index + 1);
  });

  // Telefonda parmakla kaydırarak önceki/sonraki (video kontrollerinin üzerinde değil)
  if (multi) onSwipe(dlg, (d) => show(index + d), (t) => t.tagName === 'VIDEO');

  dlg.addEventListener('keydown', (e) => {
    // Video odaktayken oklar videoda ileri/geri sarar; galeriyi değiştirmez.
    const onVideo = (e.target as HTMLElement).tagName === 'VIDEO';
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (onVideo && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
    else if (multi && e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    else if (multi && e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'Tab') {
      // Modal dialog odağı sayfadan uzak tutar; döngüyü dialog içinde kapatır.
      const f = Array.from(dlg.querySelectorAll<HTMLElement>('button:not([hidden]), video'));
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  links.forEach((a, i) =>
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      open(i, a);
    }),
  );
}
