# Sniper Espor Merkezi Yeni Site – Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sniper Espor Merkezi için sinematik, animasyonlu, sadece Türkçe, statik bir Astro sitesi kurmak; eski iki turnuvanın tüm verisini taşımak; GitHub Pages'te yayınlamak.

**Architecture:** Astro statik çıktı. Tüm içerik `src/content/` (turnuvalar, YAML) ve `src/data/` (site, sistemler, oyunlar, TS) altında. Sayfalar bu veriden üretilir. Animasyonlar CSS + küçük vanilla JS (IntersectionObserver). Saf yardımcı fonksiyonlar Vitest ile, üretilen HTML ise `dist/` üzerinde çalışan Vitest testleriyle doğrulanır.

**Tech Stack:** Astro 5 (güncel), TypeScript, Vitest, `@astrojs/sitemap`, ffmpeg + yt-dlp (yerelde kurulu, medya hazırlığı için), GitHub Actions → GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-20-sniper-espor-site-design.md`

## Global Constraints

- Tüm görünen metin Türkçe. İngilizce yok, dil seçici yok.
- Yönetim paneli, üyelik, giriş, Firebase, sunucu yok.
- WhatsApp sadece iletişim: `https://wa.me/905393314983`. Turnuva kaydı metni/özelliği yok.
- Telefon gösterimi: `0539 331 49 83`.
- Adres: `Osmangazi Mah. Polat Cad. No:10A-B, Sancaktepe/İstanbul`.
- Saatler: `Her gün 09:00 – 01:00` + `Resmi ve dini bayramlar dahil açık`.
- Instagram: `https://www.instagram.com/sniperinternet/` (başka sosyal hesap yok).
- Fiyatlar: Platinum `85` TL/saat, Gold `80` TL/saat, Direksiyon Seti `200` TL/saat.
- Astro `base`: `/sniperespor-v2/`, `site`: `https://omurbektass.github.io`. Tüm iç linkler ve medya yolları `withBase()` ile üretilir (domain taşınınca base `/` olacak).
- Domain/DNS/`CNAME` dosyasına dokunulmaz. Domain taşıma ayrı iş, sahibin onayıyla.
- `git push` ve her internet indirmesi (fragman, görsel) öncesi sahipten onay alınır (proje `CLAUDE.md`: önemli işlemler onaysız yapılmaz).
- `prefers-reduced-motion: reduce` iken otomatik video oynamaz, sürekli animasyonlar durur.
- Videolar: `muted`, `playsinline`, `loop`, `preload="none"`, `poster` zorunlu; sadece görünürken oynar.

## Review Focus

1. **Base path altında kırık link/medya** – site `/sniperespor-v2/` altında yayınlanınca her `href`/`src` çalışmalı. → Task 9 `dist` testi: kökten başlayan her iç yol base ile başlar.
2. **Özel karakterli oyuncu adları** (`愛してます`, `TurboS****İ31`, `İ`, `ş`) bozulmadan ve kaçışlı görünmeli. → Task 3 veri testi + Task 9 `dist` testi.
3. **Eksik isteğe bağlı bölüm** – 8 Mart'ta final istatistikleri yok, 15 Kasım'da çatışma skoru yok. Sayfada boş başlık, `undefined`, `NaN`, `—` dışında anlamsız değer çıkmamalı. → Task 9 `dist` testi.
4. **Telefon / yavaş bağlantı** – video sayfa açılışında inmemeli. → Task 6 `dist` testi: tüm `<video>` `preload="none"` + `poster` taşır.
5. **JavaScript kapalı / yüklenemedi** – fiyatlar, adres, turnuva sonuçları HTML'de görünür olmalı (animasyon gizlemesi JS ile eklenir, JS yoksa içerik görünür). → Task 8 `dist` testi + `.reveal` sınıfı sadece `html.js` altında gizler.

---

## Dosya Yapısı

```
astro.config.mjs            base/site/sitemap
package.json                scripts: dev, build, test, test:dist
vitest.config.ts
.github/workflows/deploy.yml
public/
  favicon.png
  og.jpg
  galeri/1.jpeg 2.jpg 3.jpeg
  turnuvalar/8-mart-2026/...      (eski turnuva_resimler/8-mart-2026 içeriği)
  turnuvalar/15-kasim-2026/...
  oyunlar/<slug>.webp             kart görseli (fragmandan kare)
  oyunlar/<slug>.mp4 / .webm      5–8 sn klip
scripts/
  make-clip.ps1                   fragmandan klip + poster üretir
src/
  content.config.ts               turnuva şeması (zod)
  content/turnuvalar/8-mart-2026.yaml
  content/turnuvalar/15-kasim-2026.yaml
  data/site.ts  systems.ts  games.ts
  lib/url.ts  whatsapp.ts  tournament.ts
  layouts/Base.astro              head, SEO, header, footer, WhatsApp butonu
  components/
    Header.astro Footer.astro WhatsAppFloat.astro Logo.astro
    home/Hero.astro GamesGrid.astro GameCard.astro Systems.astro
         TournamentsPreview.astro Gallery.astro Contact.astro
    tournament/TourHero.astro MvpCard.astro Leaderboard.astro
         Bracket.astro FinalStats.astro MediaGallery.astro
  scripts/reveal.ts hero.ts lightbox.ts
  styles/global.css
  pages/index.astro  404.astro
        turnuvalar/index.astro  turnuvalar/[slug].astro
tests/
  lib.test.ts  content.test.ts  dist.test.ts
```

Eski site kaynağı: `git clone --depth 1 https://github.com/OmurBektas/sniperespormerkezi-website "C:/Users/ççç/AppData/Local/Temp/claude/s/000587810018/scratchpad/repo"` (zaten klonlu; yoksa tekrar klonla). Aşağıda `OLD/` bu klasör demektir.

---

### Task 1: Astro iskeleti, test altyapısı, yayın akışı

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.github/workflows/deploy.yml`, `src/pages/index.astro` (geçici), `src/lib/url.ts`, `tests/lib.test.ts`
- Modify: `.gitignore` (+ `node_modules/`, `dist/`, `.astro/`)

**Interfaces:**
- Produces: `withBase(path: string): string` – `import.meta.env.BASE_URL` ile birleştirir, çift `/` üretmez; `http`/`https`/`mailto`/`tel`/`#` ile başlayanları aynen döndürür.
- Produces: npm scripts `build`, `test` (`vitest run tests/lib.test.ts tests/content.test.ts`), `test:dist` (`astro build && vitest run tests/dist.test.ts`).

- [ ] **Step 1:** `npm create astro@latest . -- --template minimal --typescript strict --no-install --no-git --skip-houston` çalıştır (klasör boş değilse geçici klasörde oluşturup dosyaları taşı; `docs/`, `CLAUDE.md`, `.gitignore` korunur). Sonra `npm i` ve `npm i -D vitest @astrojs/sitemap`.
- [ ] **Step 2:** `astro.config.mjs`: `site: 'https://omurbektass.github.io'`, `base: '/sniperespor-v2/'`, `trailingSlash: 'always'`, `integrations: [sitemap()]`.
- [ ] **Step 3: Failing test** `tests/lib.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest';
vi.stubEnv('BASE_URL', '/sniperespor-v2/');
const { withBase } = await import('../src/lib/url');
describe('withBase', () => {
  it('iç yolu base ile birleştirir', () => {
    expect(withBase('/turnuvalar/')).toBe('/sniperespor-v2/turnuvalar/');
    expect(withBase('galeri/1.jpeg')).toBe('/sniperespor-v2/galeri/1.jpeg');
    expect(withBase('/')).toBe('/sniperespor-v2/');
  });
  it('dış linklere dokunmaz', () => {
    expect(withBase('https://wa.me/905393314983')).toBe('https://wa.me/905393314983');
    expect(withBase('#iletisim')).toBe('#iletisim');
  });
});
```

- [ ] **Step 4:** `npx vitest run tests/lib.test.ts` → FAIL (modül yok).
- [ ] **Step 5:** `src/lib/url.ts` içinde `withBase` yaz.
- [ ] **Step 6:** `npx vitest run tests/lib.test.ts` → PASS.
- [ ] **Step 7:** `.github/workflows/deploy.yml`: `withastro/action@v3` + `actions/deploy-pages@v4`, `push` → `main` tetikler, `permissions: pages: write, id-token: write`.
- [ ] **Step 8:** `npm run build` → hatasız, `dist/index.html` var.
- [ ] **Step 9: Commit** `git add -A && git commit -m "Astro iskeleti, withBase, yayin akisi"` (push yok).

---

### Task 2: Sabit veri – site, sistemler, oyunlar

**Files:**
- Create: `src/data/site.ts`, `src/data/systems.ts`, `src/data/games.ts`, `src/lib/whatsapp.ts`
- Test: `tests/lib.test.ts` (ekle)

**Interfaces:**
- Produces: `site: { name: 'Sniper Espor Merkezi'; phoneDisplay: '0539 331 49 83'; phoneIntl: '905393314983'; address: string; mapsUrl: string; mapsEmbedUrl: string; hours: string; hoursNote: string; instagram: string; openingHoursSpec: 'Mo-Su 09:00-01:00' }`
- Produces: `whatsappUrl(phoneIntl: string, text?: string): string` → `https://wa.me/<no>` ; text varsa `?text=<encodeURIComponent>`.
- Produces: `type System = { id: 'platinum'|'gold'|'direksiyon'; name: string; price: number; specs: string[]; featured?: boolean; racing?: boolean }`, `systems: System[]` (spec §9'daki değerler, aynen).
- Produces: `type Effect = 'sparks'|'cubes'|'speed'|'glow'`; `type Game = { slug: string; name: string; category: 'FPS'|'MOBA'|'Sandbox'|'Açık Dünya'|'Yarış'|'Simülasyon'; effect: Effect; image: string; clip?: string; heroOrder?: number; racing?: boolean }`; `games: Game[]`; `heroGames(): Game[]` (heroOrder'a göre sıralı).

Oyun listesi (slug · ad · kategori · efekt · heroOrder · racing):
`valorant · Valorant · FPS · sparks · 1` · `lol · League of Legends · MOBA · glow · 2` · `cs2 · CS2 · FPS · sparks · 3` · `wolfteam · Wolfteam · FPS · sparks · 4` · `assetto-corsa · Assetto Corsa · Yarış · speed · 5 · racing` · `minecraft · Minecraft · Sandbox · cubes` · `cs16 · Counter-Strike 1.5 / 1.6 · FPS · sparks` · `gta5 · GTA V · Açık Dünya · glow` · `roblox · Roblox · Sandbox · cubes` · `ets2 · Euro Truck Simulator 2 · Simülasyon · speed · racing` · `forza-horizon-6 · Forza Horizon 6 · Yarış · speed · racing` · `dirt-rally-2 · DiRT Rally 2.0 · Yarış · speed · racing`.
`image` = `/oyunlar/<slug>.webp`, `clip` = `/oyunlar/<slug>` (uzantısız; bileşen `.webm` + `.mp4` ekler) – sadece heroOrder'ı olanlarda.

- [ ] **Step 1: Failing tests:**

```ts
import { whatsappUrl } from '../src/lib/whatsapp';
import { games, heroGames } from '../src/data/games';
import { systems } from '../src/data/systems';
it('whatsapp linki', () => {
  expect(whatsappUrl('905393314983')).toBe('https://wa.me/905393314983');
  expect(whatsappUrl('905393314983', 'Merhaba, yer var mı?')).toBe('https://wa.me/905393314983?text=Merhaba%2C%20yer%20var%20m%C4%B1%3F');
});
it('12 oyun kartı, benzersiz slug, 5 giriş oyunu doğru sırada', () => {
  expect(games).toHaveLength(12); // CS 1.5/1.6 tek kart: 13 isim, 12 kart
  expect(new Set(games.map(g => g.slug)).size).toBe(games.length);
  expect(heroGames().map(g => g.slug)).toEqual(['valorant','lol','cs2','wolfteam','assetto-corsa']);
  expect(heroGames().every(g => g.clip)).toBe(true);
});
it('fiyatlar', () => {
  expect(systems.map(s => [s.id, s.price])).toEqual([['platinum',85],['gold',80],['direksiyon',200]]);
});
```

- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Dört dosyayı yaz. `systems` donanım maddeleri spec §9'dan kelimesi kelimesine.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Commit** `"Site, sistem ve oyun verisi"`.

---

### Task 3: Turnuva şeması ve eski turnuvaların taşınması

**Files:**
- Create: `src/content.config.ts`, `src/content/turnuvalar/8-mart-2026.yaml`, `src/content/turnuvalar/15-kasim-2026.yaml`, `src/lib/tournament.ts`, `tests/content.test.ts`
- Copy: `OLD/turnuva_resimler/8-mart-2026/**` → `public/turnuvalar/8-mart-2026/`, `OLD/turnuva_resimler/15-kasim-2026/**` → `public/turnuvalar/15-kasim-2026/` (alt klasör yapısını sadeleştir: `mvp.<ext>`, `galeri/<n>.<ext>`)

**Interfaces:**
- Produces şema (`turnuvalar` collection, `glob` loader, id = dosya adı = URL slug):

```ts
const player = z.object({ name: z.string(), k: z.number(), d: z.number(), a: z.number() });
z.object({
  title: z.string(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: z.string(),
  status: z.string(), game: z.string(), description: z.string(), cover: z.string().optional(),
  mvp: z.object({ name: z.string(), image: z.string(), kills: z.number(), deaths: z.number(), acs: z.number().optional() }).optional(),
  leaderboard: z.object({ rule: z.string().optional(), entries: z.array(player.extend({ acs: z.number().optional() })) }).optional(),
  bracket: z.object({
    intro: z.string().optional(),
    groups: z.array(z.object({ name: z.string(), players: z.array(player) })),
    finalists: z.array(z.object({ name: z.string(), players: z.array(z.string()) })),
    final: z.object({ name: z.string(), teams: z.array(z.object({ label: z.string(), players: z.array(player) })) }),
  }).optional(),
  finalStats: z.object({ title: z.string(), teams: z.array(z.object({ label: z.string(),
    players: z.array(player.extend({ firstBlood: z.number(), plants: z.number(), defuses: z.number() })) })) }).optional(),
  media: z.array(z.object({ type: z.enum(['image','video']), src: z.string(), alt: z.string().optional() })).default([]),
})
```

- Produces `src/lib/tournament.ts`:
  - `kda(p: {k:number;d:number;a:number}): string` → `"27 / 16 / 3"`
  - `leaderMetric(e): { label: 'ÇATIŞMA SKORU'|'ÖLDÜRME'; value: number }` – `acs` varsa o, yoksa `k`.
  - `sortByDateDesc<T extends { data: { date: string } }>(list: T[]): T[]`
  - `formatDateTR(iso: string): string` → `"15 Kasım 2026"`

- [ ] **Step 1: Failing tests** (`tests/content.test.ts`; YAML'ı `yaml` paketiyle okur – `npm i -D yaml`; şemayı `src/content.config.ts`'ten ayrı `src/lib/tournament-schema.ts`'e koy ki testte import edilebilsin):

```ts
it('8 Mart verisi', () => {
  const t = load('8-mart-2026');
  expect(t.mvp).toMatchObject({ name: '愛してます', kills: 24, deaths: 15, acs: 310 });
  expect(t.leaderboard.entries.map(e => e.acs)).toEqual([310, 288, 285]);
  expect(t.bracket.groups.map(g => g.players.length)).toEqual([10, 10]);
  expect(t.bracket.groups[1].players.at(-1).name).toBe('TurboS****İ31');
  expect(t.bracket.final.teams[0].players[0]).toEqual({ name: '愛してます', k: 24, d: 15, a: 1 });
  expect(t.finalStats).toBeUndefined();
});
it('15 Kasım verisi', () => {
  const t = load('15-kasim-2026');
  expect(t.mvp).toMatchObject({ name: 'Jeanne', kills: 27, deaths: 16 });
  expect(t.mvp.acs).toBeUndefined();
  expect(t.leaderboard.entries).toHaveLength(10);
  expect(t.leaderboard.entries[1]).toEqual({ name: '45ayakmuq', k: 27, d: 20, a: 5 });
  expect(t.finalStats.teams.map(x => x.players.length)).toEqual([5, 5]);
  expect(t.finalStats.teams[0].players[3]).toEqual({ name: 'ezra', k: 11, d: 16, a: 8, firstBlood: 1, plants: 12, defuses: 0 });
});
it('her medya dosyası public/ altında var', () => { /* her turnuva: mvp.image + media[].src için fs.existsSync('public'+src) */ });
it('yardımcılar', () => {
  expect(kda({ k: 27, d: 16, a: 3 })).toBe('27 / 16 / 3');
  expect(leaderMetric({ name: 'x', k: 24, d: 15, a: 1, acs: 310 })).toEqual({ label: 'ÇATIŞMA SKORU', value: 310 });
  expect(leaderMetric({ name: 'x', k: 27, d: 16, a: 3 })).toEqual({ label: 'ÖLDÜRME', value: 27 });
  expect(formatDateTR('2026-03-08')).toBe('8 Mart 2026');
});
```

- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Medyayı kopyala; şemayı ve yardımcıları yaz.
- [ ] **Step 4:** YAML'ları doldur. Kaynak: `OLD/turnuva-8-mart-2026.html` ve `OLD/turnuva-15-kasim-2026.html` – görünen her metin ve sayı aynen (başlık, açıklama, tarih, saat `15:00` / `13:00`, durum `Tamamlandı`, sıralama kuralı metni `5v5 finali · Öldürme sayısına göre, eşitlikte daha az ölüm önde.`, bracket intro, grup adları, final takım etiketleri `ŞAMPİYON TAKIM` / `2. TAKIM`, final istatistik tablosu tamamı). İsimleri elle yazma: HTML'den kopyala.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6:** Eski sayfa ile YAML'ı yan yana koyup her sayıyı bir kez daha karşılaştır (Review Focus #2).
- [ ] **Step 7: Commit** `"Turnuva semasi ve eski turnuvalarin tasinmasi"`.

---

### Task 4: Temel düzen, stil, SEO

**Files:**
- Create: `src/layouts/Base.astro`, `src/components/{Header,Footer,WhatsAppFloat,Logo}.astro`, `src/styles/global.css`, `src/scripts/reveal.ts`, `src/pages/404.astro`, `public/favicon.png`, `public/og.jpg`, `public/robots.txt` (`Sitemap:` satırıyla)
- Test: `tests/dist.test.ts` (oluştur)

**Interfaces:**
- Consumes: `withBase`, `site`, `whatsappUrl`.
- Produces: `<Base title: string; description: string; image?: string>` – `<html lang="tr" class="no-js">`, inline script `no-js`→`js`; `<title>`, meta description, Open Graph + Twitter, canonical, favicon, `LocalBusiness` JSON-LD (`name`, `address`, `telephone: '+905393314983'`, `openingHours: 'Mo-Su 09:00-01:00'`, `sameAs: [instagram]`, `url`).
- Produces: CSS değişkenleri `--red:#ff3e3e; --orange:#ff6b00; --bg:#07070a; --card:#111116; --text:#f2f2f2; --muted:#9a9aa5`; fontlar Chakra Petch (başlık) + Inter (metin), Google Fonts `display=swap`.
- Produces: `.reveal` sınıfı – `html.js .reveal{opacity:0;transform:translateY(24px)}`, görünür olunca `.is-in`; `reveal.ts` IntersectionObserver ile ekler. Reduced-motion'da hemen `.is-in`.
- Header: Logo · Oyunlar `#oyunlar` · Sistemler `#sistemler` · Turnuvalar `/turnuvalar/` · Galeri `#galeri` · İletişim `#iletisim`. Ana sayfa dışında `#` linkleri `withBase('/') + '#...'`. Mobil (<900px) hamburger, `aria-expanded`.
- Logo: nişangah SVG (daire + artı) + "SNIPER" yazısı.
- Favicon: `https://i.postimg.cc/Fzn4W2w9/Eren-Internet-Cafe-400.png` → **önce sahibe sor**, sonra `public/favicon.png` olarak indir. `og.jpg`: 1200×630, koyu zemin + logo + "Sancaktepe · Her gün 09:00 – 01:00"; ffmpeg veya bir Astro sayfasının ekran görüntüsüyle üret.

- [ ] **Step 1: Failing test** `tests/dist.test.ts` (yardımcı: `html(path)` → `fs.readFileSync('dist/'+path,'utf8')`; build `base` altında olsa da `dist/` kökü base'siz):

```ts
it('ana sayfa head', () => {
  const h = html('index.html');
  expect(h).toContain('<html lang="tr"');
  expect(h).toMatch(/<meta name="description" content="[^"]{50,}/);
  expect(h).toContain('property="og:image"');
  expect(h).toContain('"@type":"LocalBusiness"');
  expect(h).toContain('https://wa.me/905393314983');
  expect(h).toContain('https://www.instagram.com/sniperinternet/');
});
it('404 var', () => expect(html('404.html')).toContain('Sayfa bulunamadı'));
```

- [ ] **Step 2:** `npm run test:dist` → FAIL.
- [ ] **Step 3:** Dosyaları yaz; `index.astro` şimdilik Base + boş `<main>`.
- [ ] **Step 4:** `npm run test:dist` → PASS.
- [ ] **Step 5:** `npm run dev` + tarayıcıda 375px ve 1280px'te menüyü kontrol et (hamburger açılıp kapanıyor, taşma yok).
- [ ] **Step 6: Commit** `"Temel duzen, stil, SEO, 404"`.

---

### Task 5: Oyun görselleri ve klipleri

**Files:**
- Create: `scripts/make-clip.ps1`, `public/oyunlar/<slug>.webp` (12 adet), `public/oyunlar/<slug>.webm` + `.mp4` (5 giriş oyunu)
- Test: `tests/content.test.ts` (ekle)

**Interfaces:**
- Consumes: `games` (slug, heroOrder).
- Produces: `make-clip.ps1 -Source <dosya> -Slug <slug> -Start <ss> [-Duration 6]` →
  - `public/oyunlar/<slug>.mp4`: H.264, 1280px genişlik, sessiz (`-an`), `-crf 28`, `+faststart`
  - `public/oyunlar/<slug>.webm`: VP9, 1280px, sessiz, `-crf 38 -b:v 0`
  - `public/oyunlar/<slug>.webp`: `Start+1` sn'den tek kare, 1280px, kalite 80 (hem kart hem `poster`)
  - Sadece kart görseli isteyen oyunlar için `-ImageOnly` anahtarı (sadece `.webp`).

- [ ] **Step 1: Failing test:**

```ts
it('her oyunun görseli, giriş oyunlarının klibi var ve küçük', () => {
  for (const g of games) expect(fs.existsSync(`public/oyunlar/${g.slug}.webp`)).toBe(true);
  for (const g of heroGames()) for (const ext of ['mp4','webm']) {
    const f = `public/oyunlar/${g.slug}.${ext}`;
    expect(fs.existsSync(f)).toBe(true);
    expect(fs.statSync(f).size).toBeLessThan(3_000_000);
  }
});
```

- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** `make-clip.ps1` yaz.
- [ ] **Step 4:** Her oyun için yayıncının **resmi** YouTube kanalındaki resmi fragmanı bul (Riot, Valve, Joymax/Wolfteam yayıncısı, Kunos, Mojang, Rockstar, Roblox, SCS, Playground/Xbox, Codemasters). Liste (oyun · kanal · video başlığı · URL · süre) olarak **sahibe göster ve onay al**. Onaysız indirme yok.
- [ ] **Step 5:** Onaylananları `yt-dlp -f "bv*[height<=1080]" -o "<scratchpad>/trailers/<slug>.%(ext)s" <url>` ile scratchpad'e indir (repoya değil). Her biri için oyun içi görüntülü, logo/yazı az bir 6 sn aralık seç; `make-clip.ps1` ile üret. Giriş dışı 7 oyunda `-ImageOnly`.
- [ ] **Step 6:** `npm test` → PASS. Kareleri tek tek aç, bulanık/siyah/yazı dolu kare varsa `-Start` değiştir.
- [ ] **Step 7: Commit** `"Oyun gorselleri ve klipleri"` (fragman kaynak dosyaları commit edilmez).

---

### Task 6: Giriş bölümü (Hero) – video döngülü oyun geçişi

**Files:**
- Create: `src/components/home/Hero.astro`, `src/scripts/hero.ts`
- Modify: `src/pages/index.astro`
- Test: `tests/dist.test.ts` (ekle)

**Interfaces:**
- Consumes: `heroGames()`, `site`, `whatsappUrl`, `withBase`.
- Produces: tam ekran `<section id="giris">`. Her oyun bir `.slide` (video + oyun adı + kategori etiketi). Ortada "SNIPER" / "ESPOR MERKEZİ" başlığı, kısa tanıtım metni (donanımla çelişmeyen; "RTX serisi" deme), butonlar **Yol Tarifi** (`site.mapsUrl`, yeni sekme) ve **WhatsApp** (`whatsappUrl`). Altta ilerleme çubuğu + 5 nokta (tıklanabilir, `aria-label="<oyun> göster"`).
- `hero.ts`: 7 sn'de bir sonraki slayt; geçiş = solma + 1.12→1 yakınlaşma (0.9 sn). Sadece aktif slaytın videosu `play()`, diğerleri `pause()`. Bölüm ekrandan çıkınca durur (IntersectionObserver). `document.hidden` iken durur. Reduced-motion: otomatik geçiş yok, video yok, sadece poster + noktalarla elle geçiş.
- Mobil (<768px): `<source media>` yerine JS ile `data-src` atanır; `navigator.connection?.saveData` true ise video hiç yüklenmez, poster kalır.

- [ ] **Step 1: Failing test:**

```ts
it('hero videoları hafif yüklenir', () => {
  const h = html('index.html');
  const videos = h.match(/<video[^>]*>/g) ?? [];
  expect(videos).toHaveLength(5);
  for (const v of videos) {
    expect(v).toContain('preload="none"'); expect(v).toContain('muted');
    expect(v).toContain('playsinline'); expect(v).toMatch(/poster="\/sniperespor-v2\/oyunlar\/[a-z0-9-]+\.webp"/);
  }
  expect(h).toContain('Yol Tarifi');
});
```

- [ ] **Step 2:** `npm run test:dist` → FAIL.
- [ ] **Step 3:** Bileşeni ve script'i yaz.
- [ ] **Step 4:** `npm run test:dist` → PASS.
- [ ] **Step 5:** Tarayıcıda: geçişler akıcı, sekme değişince duruyor, 375px'te yazılar taşmıyor, DevTools'ta "reduce motion" açınca otomatik geçiş yok.
- [ ] **Step 6: Commit** `"Giris bolumu: video dongulu oyun gecisi"`.

---

### Task 7: Oyunlarımız – efektli kartlar

**Files:**
- Create: `src/components/home/GamesGrid.astro`, `src/components/home/GameCard.astro`
- Modify: `src/pages/index.astro`, `src/styles/global.css` (efekt animasyonları)
- Test: `tests/dist.test.ts` (ekle)

**Interfaces:**
- Consumes: `games`.
- Produces: `<section id="oyunlar">` başlık "OYUNLARIMIZ", alt başlık "Kafemizde en çok oynanan oyunlar". Izgara: masaüstü 4 sütun, tablet 3, mobil 2. `<GameCard game={Game}>`: `<img loading="lazy" decoding="async" alt="<ad>">` Ken Burns (12 sn, alternate, 1→1.15), kategori etiketi, ad. `data-effect` = `game.effect`:
  - `sparks`: alttan yükselen 6 turuncu nokta
  - `cubes`: süzülen 5 küçük kare
  - `speed`: yatay hız çizgileri
  - `glow`: kenarda dönen ışık (conic-gradient)
  Efektler sadece CSS, `aria-hidden="true"`. Hover/focus'ta kart hafif büyür ve kırmızı parlar. Reduced-motion'da Ken Burns ve efektler durur.
- Klibi olan kartlarda (masaüstü, `(hover:hover)`) hover'da klip oynar – `hero.ts` değil, küçük satır içi script; `preload="none"`.

- [ ] **Step 1: Failing test:**

```ts
it('12 oyun kartı, tüm isimler', () => {
  const h = html('index.html');
  expect((h.match(/class="game-card/g) ?? []).length).toBe(12);
  for (const n of ['Valorant','League of Legends','Wolfteam','Minecraft','CS2','Counter-Strike 1.5 / 1.6','GTA V','Roblox','Euro Truck Simulator 2','Assetto Corsa','Forza Horizon 6','DiRT Rally 2.0'])
    expect(h).toContain(n);
});
```

- [ ] **Step 2–4:** FAIL → yaz → PASS.
- [ ] **Step 5:** Tarayıcıda 4 efekt türünü ve mobil 2 sütunu gözle kontrol et.
- [ ] **Step 6: Commit** `"Oyunlarimiz: efektli kartlar"`.

---

### Task 8: Sistemler, turnuva önizleme, galeri, iletişim

**Files:**
- Create: `src/components/home/{Systems,TournamentsPreview,Gallery,Contact}.astro`, `src/components/Footer.astro` (Task 4'teki iskeleti doldur)
- Copy: `OLD/galeri/1.jpeg, 2.jpg, 3.jpeg` → `public/galeri/`
- Modify: `src/pages/index.astro`
- Test: `tests/dist.test.ts` (ekle)

**Interfaces:**
- Consumes: `systems`, `games` (racing), `getCollection('turnuvalar')` + `sortByDateDesc`, `formatDateTR`, `site`, `whatsappUrl`, `withBase`.
- **Systems** `#sistemler`: Platinum (featured, "EN İYİ" rozeti), Gold, Direksiyon Seti kartları; fiyat `85 TL / saat` biçimi; donanım listesi. Direksiyon kartının altında racing oyunlarının küçük görselleri. Saat şeridi: "HER GÜN AÇIĞIZ · 09:00 – 01:00 · RESMİ VE DİNİ BAYRAMLAR DAHİL" kayan yazı (bir kez tanımlanıp CSS ile çoğaltılır; ekran okuyucuya bir kez okunur).
- **TournamentsPreview**: en yeni 3 turnuva kartı (kapak = `cover` ?? ilk görsel medya; tarih, oyun, MVP adı) → `withBase('/turnuvalar/'+id+'/')`; "Tüm turnuvalar →".
- **Gallery** `#galeri`: 3 fotoğraf; büyük asimetrik düzen (1 büyük + 2 küçük), yavaş Ken Burns + hover'da parlama; tıklayınca lightbox (Task 9'daki `lightbox.ts`'i kullanır – sıra gereği bu task'ta `src/scripts/lightbox.ts` oluşturulur: `initLightbox(root: HTMLElement)`; `[data-lightbox]` öğeleri, Esc ile kapanır, ok tuşları ile geçer, video destekli).
- **Contact** `#iletisim`: adres, telefon (`tel:+905393314983`), saatler, Instagram, WhatsApp butonu, gömülü Google Maps `iframe` (`loading="lazy"`, `title="Sniper Espor Merkezi konumu"`).
- Tüm bölümler `.reveal`.

- [ ] **Step 1: Failing test:**

```ts
it('fiyat, adres, saat JS olmadan HTML\'de', () => {
  const h = html('index.html');
  for (const s of ['85 TL','80 TL','200 TL','Moza R3','Osmangazi Mah. Polat Cad. No:10A-B','09:00 – 01:00','0539 331 49 83'])
    expect(h).toContain(s);
  expect(h).toContain('/sniperespor-v2/turnuvalar/15-kasim-2026/');
  expect((h.match(/\/sniperespor-v2\/galeri\/[123]\.jpe?g/g) ?? []).length).toBeGreaterThanOrEqual(3);
  expect(h).not.toMatch(/kayıt ol|üye ol|giriş yap/i);
});
```

- [ ] **Step 2–4:** FAIL → yaz → PASS.
- [ ] **Step 5:** JS kapalıyken (DevTools) sayfa okunabilir mi bak (Review Focus #5).
- [ ] **Step 6: Commit** `"Sistemler, turnuva onizleme, galeri, iletisim"`.

---

### Task 9: Turnuva listesi ve turnuva sayfası

**Files:**
- Create: `src/pages/turnuvalar/index.astro`, `src/pages/turnuvalar/[slug].astro`, `src/components/tournament/{TourHero,MvpCard,Leaderboard,Bracket,FinalStats,MediaGallery}.astro`
- Test: `tests/dist.test.ts` (ekle)

**Interfaces:**
- Consumes: turnuva collection, `kda`, `leaderMetric`, `formatDateTR`, `sortByDateDesc`, `initLightbox`, `withBase`.
- `[slug].astro`: `getStaticPaths` her turnuva için. Bölümler sırayla ve **sadece verisi varsa**: TourHero (başlık, açıklama, TARİH / SAAT / DURUM kutuları, "← Turnuvalara dön") · MvpCard (fotoğraf, "TURNUVA MVP'Sİ", isim, ÖLDÜRME, ÖLÜM, varsa ÇATIŞMA SKORU) · Leaderboard (kural metni; ilk 3 her zaman görünür, kalanlar `<details><summary>Tüm sıralamayı gör</summary>`; her satır sıra `01`, isim, `K: x | D: y | A: z`, `leaderMetric`) · Bracket (gruplar → finalistler → final takımları; sütunlu, mobilde alt alta; bağlantı çizgileri CSS) · FinalStats (`<table>`: Oyuncu, K / D / A, İlk kan, Spike kurma, Spike imha; takım başına) · MediaGallery (ızgara, video küçük resmi oynat ikonu, lightbox).
- Liste sayfası: tüm turnuvalar yeniden eskiye, kart: kapak, tarih, oyun, MVP.

- [ ] **Step 1: Failing tests:**

```ts
const t15 = () => html('turnuvalar/15-kasim-2026/index.html');
const t8 = () => html('turnuvalar/8-mart-2026/index.html');
it('15 Kasım tüm bölümler', () => {
  const h = t15();
  for (const s of ['Jeanne','K: 27 | D: 16 | A: 3','Tüm sıralamayı gör','DEATHMATCH: GRUP 1','ŞAMPİYON TAKIM','Spike imha','11 / 16 / 8'])
    expect(h).toContain(s);
});
it('8 Mart: özel karakterler, final istatistiği yok', () => {
  const h = t8();
  expect(h).toContain('愛してます'); expect(h).toContain('TurboS****İ31'); expect(h).toContain('310');
  expect(h).not.toContain('Spike imha');
  expect(h).not.toContain('Tüm sıralamayı gör'); // sadece 3 kişi: açılır liste çıkmaz
});
it('boş değer sızmıyor', () => {
  for (const h of [t15(), t8(), html('turnuvalar/index.html'), html('index.html')])
    expect(h).not.toMatch(/undefined|NaN|\[object Object\]/);
});
it('tüm iç yollar base ile başlıyor', () => {
  for (const f of ['index.html','turnuvalar/index.html','turnuvalar/15-kasim-2026/index.html','turnuvalar/8-mart-2026/index.html','404.html']) {
    const paths = [...html(f).matchAll(/(?:href|src|poster)="(\/[^"]*)"/g)].map(m => m[1]);
    for (const p of paths) expect(p.startsWith('/sniperespor-v2/'), `${f}: ${p}`).toBe(true);
  }
});
it('her yerel medya dist içinde var', () => { /* yukarıdaki yolları base'i atarak dist/ altında existsSync */ });
```

- [ ] **Step 2–4:** FAIL → yaz → PASS.
- [ ] **Step 5:** Tarayıcıda eski sayfayla (`https://www.sniperespormerkezi.com/turnuva-15-kasim-2026.html`) yan yana: hiçbir bilgi eksik değil. Lightbox'ta video oynuyor, Esc kapatıyor.
- [ ] **Step 6: Commit** `"Turnuva listesi ve turnuva sayfasi"`.

---

### Task 10: Son kontrol ve yayın

**Files:**
- Modify: gerektiği kadar (bulgulara göre)

- [ ] **Step 1:** `npm test && npm run test:dist` → hepsi PASS.
- [ ] **Step 2:** `npx astro preview` + tarayıcıda 375px ve 1280px tüm sayfaları gez; konsolda hata yok.
- [ ] **Step 3:** Lighthouse (Chrome DevTools, mobil) ana sayfa: Performance ≥ 80, Accessibility ≥ 90, SEO ≥ 95. Altındaysa en büyük sorunu düzelt.
- [ ] **Step 4:** `dist/` toplam boyutu < 200 MB (`du -sh dist`).
- [ ] **Step 5:** **Sahibe sor:** "GitHub'a yükleyip `omurbektass.github.io/sniperespor-v2` adresinde yayınlayayım mı?" Onay gelince: GitHub'da Pages kaynağını "GitHub Actions" yap (`gh api -X POST repos/omurbektass/sniperespor-v2/pages -f build_type=workflow`), `git push -u origin main`.
- [ ] **Step 6:** `gh run watch` ile yayın akışının bittiğini gör; canlı adresi tarayıcıda aç, ana sayfa ve iki turnuva sayfası yükleniyor.
- [ ] **Step 7:** Sahibe canlı linki ver. Domain taşıma (CNAME + DNS) **bu planın dışında**; ayrıca konuşulur.
