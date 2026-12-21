import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

export const html = (path: string) => fs.readFileSync('dist/' + path, 'utf8');

describe('temel düzen', () => {
  it('ana sayfa head', () => {
    const h = html('index.html');
    expect(h).toContain('<html lang="tr"');
    expect(h).toMatch(/<meta name="description" content="[^"]{50,}/);
    expect(h).toContain('property="og:image"');
    expect(h).toContain('"@type":"LocalBusiness"');
    expect(h).toContain('https://wa.me/905393314983');
    expect(h).toContain('https://www.instagram.com/sniperinternet/');
  });
  it('404 var, noindex ve canonical yok', () => {
    const h = html('404.html');
    expect(h).toContain('Sayfa bulunamadı');
    expect(h).toContain('<meta name="robots" content="noindex"');
    expect(h).not.toContain('rel="canonical"');
  });
  it('test sitesi Google\'dan gizli: her sayfada noindex', () => {
    for (const f of ['index.html', 'turnuvalar/index.html', 'turnuvalar/15-kasim-2026/index.html', 'turnuvalar/8-mart-2026/index.html']) {
      expect(html(f), f).toContain('<meta name="robots" content="noindex"');
    }
  });
  it('kafe logosu: başlıkta ve girişte dürbün çizgileriyle', () => {
    for (const f of ['index.html', 'turnuvalar/index.html', '404.html'])
      expect(html(f), f).toMatch(/<a class="logo[^"]*"[^>]*>\s*<img class="logo-mark[^"]*" src="\/sniperespor-v2\/logo-96\.webp"/);
    const h = html('index.html');
    const g = h.slice(h.indexOf('<section id="giris"'), h.indexOf('</section>', h.indexOf('<section id="giris"')));
    expect(g).toMatch(/<h1 class="emblem[^"]*"[^>]*>\s*<span class="sr-only"[^>]*>Sniper Espor Merkezi<\/span>/);
    expect(g).not.toContain('title-main');
    expect(g).not.toContain('ESPOR MERKEZİ</span>');
    expect(g).toContain('src="/sniperespor-v2/logo-katman/kalkan.webp"');
    for (const part of ['sniper', 'tufek', 'internet-cafe', 'sancaktepe', 'yil']) {
      expect(g).toContain(`src="/sniperespor-v2/logo-katman/${part}.webp"`);
      expect(fs.statSync(`public/logo-katman/${part}.webp`).size).toBeLessThan(120_000);
    }
    expect(g).not.toContain('emblem-ring');
    expect(g).not.toContain('class="scope"');
    expect(fs.statSync('public/logo-800.webp').size).toBeLessThan(200_000);
    expect(h).toContain('<link rel="icon" type="image/png" sizes="48x48" href="/sniperespor-v2/favicon.png"');
    expect(h).toContain('href="/sniperespor-v2/apple-touch-icon.png"');
    expect(h).not.toContain('favicon.svg');
    expect(fs.statSync('public/favicon.png').size).toBeLessThan(15_000);
  });
  it('ana sayfa başlığı Türkçe, atlama bağlantısı ve main hedefi var', () => {
    const h = html('index.html');
    expect(h).toMatch(/<title>[^<]*İnternet Kafe/);
    expect(h).not.toContain('Internet Cafe');
    expect(h).toContain('href="#icerik"');
    expect(h).toContain('<main id="icerik"');
    expect(h).toContain('rel="canonical"');
  });
  it('JS kapalıyken mobil menü gizlenmez (html.js kapısı)', () => {
    const css = fs.readdirSync('dist/_astro').filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync('dist/_astro/' + f, 'utf8')).join('\n') + html('index.html');
    expect(css).toMatch(/html\.js[^{]*\.nav[^{]*\{[^}]*display:none/);
    expect(css).toMatch(/html\.no-js[^{]*\.burger[^{]*\{[^}]*display:none/);
  });
});

describe('giriş bölümü', () => {
  it('hero videoları hafif yüklenir', () => {
    const h = html('index.html');
    const start = h.indexOf('<section id="giris"');
    expect(start).toBeGreaterThan(-1);
    const hero = h.slice(start, h.indexOf('</section>', start));
    const videos = hero.match(/<video[^>]*>/g) ?? [];
    expect(videos).toHaveLength(5);
    for (const v of videos) {
      expect(v).toContain('preload="none"'); expect(v).toContain('muted');
      expect(v).toContain('playsinline'); expect(v).toMatch(/\sloop[\s>]/); expect(v).toMatch(/poster="\/sniperespor-v2\/oyunlar\/[a-z0-9-]+\.webp"/);
    }
    // Video kaynakları sayfa açılışında inmemeli: sadece data-src, JS atar.
    const sources = hero.match(/<source[^>]*>/g) ?? [];
    expect(sources).toHaveLength(10);
    for (const s of sources) {
      expect(s).not.toMatch(/\ssrc=/);
      expect(s).toMatch(/data-src="\/sniperespor-v2\/oyunlar\/[a-z0-9-]+\.(webm|mp4)"/);
    }
    expect(h).toContain('Yol Tarifi');
  });
});

describe('oyunlarımız', () => {
  it('12 oyun kartı, tüm isimler', () => {
    const h = html('index.html');
    expect((h.match(/class="game-card/g) ?? []).length).toBe(12);
    for (const n of ['Valorant','League of Legends','Wolfteam','Minecraft','CS2','Counter-Strike 1.5 / 1.6','GTA V','Roblox','Euro Truck Simulator 2','Assetto Corsa','Forza Horizon 6','DiRT Rally 2.0'])
      expect(h).toContain(n);
  });
  it('kart efektleri ve klipler hafif', () => {
    const h = html('index.html');
    const start = h.indexOf('<section id="oyunlar"');
    expect(start).toBeGreaterThan(-1);
    const sec = h.slice(start, h.indexOf('</section>', start));
    expect(sec).toContain('EN ÇOK TERCİH EDİLEN OYUNLAR');
    expect(sec).not.toContain('>OYUNLARIMIZ<');
    expect(sec).toContain('çok daha fazla oyun');
    expect(sec).toMatch(/class="games-more[^"]*"[\s\S]*https:\/\/wa\.me\/905393314983/);
    for (const e of ['sparks', 'cubes', 'speed', 'glow']) expect(sec).toContain(`data-effect="${e}"`);
    const imgs = sec.match(/<img[^>]*>/g) ?? [];
    expect(imgs).toHaveLength(12);
    for (const i of imgs) { expect(i).toContain('loading="lazy"'); expect(i).toMatch(/src="\/sniperespor-v2\/oyunlar\/kapak\/[a-z0-9-]+\.webp"/); }
    const videos = sec.match(/<video[^>]*>/g) ?? [];
    expect(videos).toHaveLength(12);
    for (const v of videos) { expect(v).toContain('preload="none"'); expect(v).toContain('muted'); expect(v).toContain('poster="/sniperespor-v2/oyunlar/kapak/'); }
    for (const s of sec.match(/<source[^>]*>/g) ?? []) expect(s).not.toMatch(/\ssrc=/);
  });
});

describe('sistemler, turnuvalar, galeri, iletişim', () => {
  it('sahip isteği: hareket her zaman açık, düzen ortalı, kartlar eşit', () => {
    const css = fs.readdirSync('dist/_astro').filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync('dist/_astro/' + f, 'utf8')).join('\n') + html('index.html');
    expect(css).not.toContain('prefers-reduced-motion');
    expect(css).toMatch(/\.nav[^{]*\{[^}]*left:50%[^}]*translate\(-50%,\s*-50%\)/);
    expect(css).toMatch(/\.copy[^{]*\{[^}]*text-align:center/);
    expect(css).toMatch(/\.sys-grid[^{]*\{[^}]*align-items:stretch/);
    const h = html('index.html');
    expect(h).toMatch(/<button class="pause[^"]*"[^>]*aria-pressed="false"[^>]*aria-label="Slaytları durdur"/);
  });
  it('turnuva kartı eski sitenin fotoğrafını kullanır, altında bilgi paneli ve iki bağlantı var', () => {
    const h = html('index.html');
    const ts = h.indexOf('<section id="turnuvalar"');
    const sec = h.slice(ts, h.indexOf('</section>', ts));
    expect(sec).toMatch(/class="arena-bg"[^>]*src="\/sniperespor-v2\/turnuvalar\/15-kasim-2026\/galeri\/large\/4\.webp"|src="\/sniperespor-v2\/turnuvalar\/15-kasim-2026\/galeri\/large\/4\.webp"[^>]*class="arena-bg"/);
    expect(sec.indexOf('class="drawer')).toBeGreaterThan(sec.indexOf('class="arena'));
    expect(sec).toContain('her ay en az bir turnuva');
    expect(sec).toContain('katılım tamamen ücretsizdir');
    expect(sec).toContain('href="https://www.instagram.com/sniperinternet/"');
    expect(sec).toContain('href="https://chat.whatsapp.com/JH78La7YmeoLPZikssWB4N"');
  });
  it('ana sayfada turnuvalar tek tanıtım kartı: arşive buton ve turnuva biletleri', () => {
    const h = html('index.html');
    const ts = h.indexOf('<section id="turnuvalar"');
    const sec = h.slice(ts, h.indexOf('</section>', ts));
    expect((sec.match(/class="arena[ "]/g) ?? []).length).toBe(1);
    expect(sec).toMatch(/href="\/sniperespor-v2\/turnuvalar\/"[^>]*>Arşive gir/);
    expect((sec.match(/class="ticket"/g) ?? []).length).toBe(2);
    expect(sec).not.toContain('tour-card');
  });
  it('fiyat, adres, saat JS olmadan HTML\'de', () => {
    const h = html('index.html');
    for (const s of ['85 TL','80 TL','200 TL','Moza R3','Osmangazi Mah. Polat Cad. No:10A-B','09:00 – 01:00','0539 331 49 83'])
      expect(h).toContain(s);
    expect(h).toContain('/sniperespor-v2/turnuvalar/15-kasim-2026/');
    // Galeri: 3 optimize görsel (srcset, /_astro/ webp/avif), lightbox büyük WebP'ye gider, orijinale değil.
    const gs = h.indexOf('<section id="galeri"');
    expect(gs).toBeGreaterThan(-1);
    const gal = h.slice(gs, h.indexOf('</section>', gs));
    const links = gal.match(/<a [^>]*data-lightbox[^>]*>/g) ?? [];
    expect(links).toHaveLength(3);
    for (const a of links) expect(a).toMatch(/href="\/sniperespor-v2\/_astro\/[^"]+\.webp"/);
    const imgs = gal.match(/<img[^>]*>/g) ?? [];
    expect(imgs).toHaveLength(3);
    for (const i of imgs) { expect(i).toMatch(/srcset="\/sniperespor-v2\/_astro\/[^"]+\.(webp|avif) \d+w/); expect(i).toContain('loading="lazy"'); }
    expect(gal).not.toMatch(/galeri\/[123]\.jpe?g/);
    // Turnuva kartı kapakları küçük türev kullanır.
    expect(h).toMatch(/src="\/sniperespor-v2\/turnuvalar\/[^"]+\/thumb\/[^"]+\.webp"/);
    expect(h).not.toMatch(/kayıt ol|üye ol|giriş yap/i);
  });
});

describe('turnuva sayfaları', () => {
  const t15 = () => html('turnuvalar/15-kasim-2026/index.html');
  const t8 = () => html('turnuvalar/8-mart-2026/index.html');
  const PAGES = ['index.html', 'turnuvalar/index.html', 'turnuvalar/15-kasim-2026/index.html', 'turnuvalar/8-mart-2026/index.html', '404.html'];
  const BASE = '/sniperespor-v2/';
  /** Kökten başlayan tüm href/src/poster ve srcset adresleri. */
  const rootPaths = (h: string) => [
    ...[...h.matchAll(/(?:href|src|poster)="(\/[^"]*)"/g)].map((m) => m[1]),
    ...[...h.matchAll(/srcset="([^"]*)"/g)].flatMap((m) =>
      m[1].split(',').map((s) => s.trim().split(/\s+/)[0]).filter((u) => u.startsWith('/')),
    ),
  ];

  it('15 Kasım tüm bölümler', () => {
    const h = t15();
    for (const s of ['Jeanne', 'K: 27 | D: 16 | A: 3', 'Tüm sıralamayı gör', 'DEATHMATCH: GRUP 1', 'ŞAMPİYON TAKIM', 'Spike imha', '11 / 16 / 8'])
      expect(h).toContain(s);
    for (const s of ['TARİH', 'SAAT', 'DURUM', '15 Kasım 2026', '13:00', 'Tamamlandı', 'MVP’Sİ', 'ÖLDÜRME', 'ÖLÜM',
      'GRUP 2 FİNALİSTLERİ', 'BÜYÜK FİNAL (5v5)', '2. TAKIM', '5v5 FİNAL İSTATİSTİKLERİ', 'Şampiyon takım', 'İkinci takım',
      'İlk kan', 'Spike kurma', 'DANAVAR', 'iys67', 'Turnuvalara dön'])
      expect(h).toContain(s);
    // 15 Kasım'da çatışma skoru yok: MVP kartında da sıralamada da çıkmaz.
    expect(h).not.toContain('ÇATIŞMA SKORU');
    // Sıralama: ilk 3 açıkta, kalan 7 <details> içinde.
    const d = h.slice(h.indexOf('<details'), h.indexOf('</details>'));
    expect(d).toContain('DANAVAR');
    expect(d).not.toContain('>Jeanne<');
    // Sayaç rozeti lightbox'un global .lb-count sınıfıyla çakışmamalı.
    expect(d).toContain('class="lb-more-count"'); expect(h).not.toMatch(/class="lb-count"/);
    // Galeri: 6 görsel + 1 video; görsel lightbox'u büyük WebP, video orijinal mp4 ve poster.
    const links = h.match(/<a [^>]*data-lightbox[^>]*>/g) ?? [];
    expect(links).toHaveLength(7);
    expect(links.filter((a) => /href="\/sniperespor-v2\/turnuvalar\/15-kasim-2026\/galeri\/large\/\d\.webp"/.test(a))).toHaveLength(6);
    expect(links.filter((a) => a.includes('data-type="video"') && a.includes('href="/sniperespor-v2/turnuvalar/15-kasim-2026/galeri/1.mp4"'))).toHaveLength(1);
    expect(h).toContain('/sniperespor-v2/turnuvalar/15-kasim-2026/galeri/thumb/1.webp');
    expect(h).toContain('Turnuvanın en heyecanlı anları, öne çıkan vuruşlar ve e-spor merkezimizden manzaralar.');
    expect(h).toContain('/sniperespor-v2/turnuvalar/15-kasim-2026/thumb/mvp.webp');
    expect(h).toMatch(/property="og:image" content="https:\/\/omurbektass\.github\.io\/sniperespor-v2\/turnuvalar\/15-kasim-2026\/[^"]*thumb\/[^"]+\.webp"/);
  });

  it('8 Mart: özel karakterler, final istatistiği yok', () => {
    const h = t8();
    expect(h).toContain('愛してます'); expect(h).toContain('TurboS****İ31'); expect(h).toContain('310');
    expect(h).toContain('ÇATIŞMA SKORU'); expect(h).toContain('YETİMISIRAN'); expect(h).toContain('akın');
    expect(h).not.toContain('Spike imha');
    expect(h).not.toContain('FİNAL İSTATİSTİKLERİ');
    expect(h).not.toContain('Tüm sıralamayı gör'); // sadece 3 kişi: açılır liste çıkmaz
    expect(h).not.toContain('<details');
  });

  it('turnuva listesi yeniden eskiye, kartlarda kapak, tarih, oyun, MVP', () => {
    const h = html('turnuvalar/index.html');
    const i15 = h.indexOf('/sniperespor-v2/turnuvalar/15-kasim-2026/');
    const i8 = h.indexOf('/sniperespor-v2/turnuvalar/8-mart-2026/');
    expect(i15).toBeGreaterThan(-1); expect(i8).toBeGreaterThan(i15);
    for (const s of ['15 Kasım 2026', '8 Mart 2026', 'Valorant', 'Jeanne', '愛してます']) expect(h).toContain(s);
    expect(h).toMatch(/src="\/sniperespor-v2\/turnuvalar\/15-kasim-2026\/[^"]*thumb\/[^"]+\.webp"/);
    expect(h).toMatch(/src="\/sniperespor-v2\/turnuvalar\/8-mart-2026\/[^"]*thumb\/[^"]+\.webp"/);
  });

  it('boş değer sızmıyor', () => {
    for (const h of [t15(), t8(), html('turnuvalar/index.html'), html('index.html')])
      expect(h).not.toMatch(/undefined|NaN|\[object Object\]/);
  });

  it('tüm iç yollar base ile başlıyor', () => {
    for (const f of PAGES) {
      const paths = rootPaths(html(f));
      expect(paths.length, f).toBeGreaterThan(0);
      for (const p of paths) expect(p.startsWith(BASE), `${f}: ${p}`).toBe(true);
    }
  });

  it('her yerel medya dist içinde var', () => {
    for (const f of PAGES) {
      for (const p of rootPaths(html(f))) {
        if (!p.startsWith(BASE)) continue; // yukarıdaki test yakalar
        let rest = decodeURI(p.slice(BASE.length).split(/[?#]/)[0]);
        if (rest === '' || rest.endsWith('/')) rest += 'index.html';
        expect(fs.existsSync('dist/' + rest), `${f}: ${p}`).toBe(true);
      }
    }
  });
});
