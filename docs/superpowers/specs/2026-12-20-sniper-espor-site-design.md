# Sniper Espor Merkezi – Yeni Web Sitesi Tasarımı

Tarih: 2026-12-20
Repo: https://github.com/omurbektass/sniperespor-v2
Eski site: https://www.sniperespormerkezi.com (repo: OmurBektas/sniperespormerkezi-website)

## 1. Amaç ve neden

Sniper Espor Merkezi, İstanbul Sancaktepe'de bir internet kafe / espor merkezi. Eski site çalışıyor ama "cansız" duruyor, galeri boş, her turnuva elle kopyalanmış ayrı bir HTML dosyası ve içerik Firebase + yönetim paneline bağlı.

Yeni site sıfırdan kuruluyor. Ana amaç **dükkanı tanıtmak**: hangi oyunlar oynanıyor, sistemler ve fiyatlar, konum, çalışma saatleri. Siteye giren kişi ilk saniyede "canlı, hareketli, gerçek bir espor merkezi" hissini almalı.

İkinci amaç **turnuva arşivini tutmak**. Arşiv sahibi için önemli: geçmiş turnuvaların skorları, MVP'leri, fotoğraf ve videoları kaybolmamalı.

## 2. Hedefler

- Animasyonlu, hareketli, "sinematik" bir site. Giriş bölümü oyun fragmanı gibi.
- Kafede oynanan oyunları animasyonlu kartlarla göstermek.
- Sistemleri, fiyatları, konumu, saatleri net göstermek.
- Mevcut iki turnuvanın (8 Mart 2026, 15 Kasım 2026) tüm içeriğini taşımak.
- Yeni turnuva eklemek = tek bir veri dosyasına kayıt eklemek.
- Telefonda hızlı ve akıcı çalışmak.
- Google'da düzgün görünmek (açıklama, paylaşım önizlemesi, yerel işletme bilgisi).

## 3. Hedef olmayanlar

- Yönetim paneli yok. İçerik değişiklikleri kodda yapılır (sahip söyler, geliştirici ekler).
- Üyelik, oyuncu kaydı, giriş sayfası yok.
- Online turnuva kaydı yok. WhatsApp turnuva kaydı için **değil**, sadece kafeye mesaj atmak için.
- Online rezervasyon / ödeme yok.
- İngilizce yok. Site sadece Türkçe.
- Firebase veya herhangi bir sunucu yok.

## 4. Anti-hedefler (çalışsa bile başarısızlık sayılır)

- Düz, statik, "kurumsal şablon" gibi görünen bir site.
- Telefonda takılan, geç açılan, pil yiyen animasyonlar.
- Eski turnuva verisinin (skor, istatistik, medya) eksik taşınması.
- Kafenin değil başka bir markanın izlenimini veren içerik.

## 5. Kısıtlar

- **Barındırma:** GitHub Pages (ücretsiz). Repo public.
- **Domain:** `www.sniperespormerkezi.com` yeni site bitene kadar eski sitede kalır. Domain taşıma ve DNS değişikliği **sadece sahibin açık onayıyla** yapılır. O zamana kadar yeni site `omurbektass.github.io/sniperespor-v2` adresinden test edilir.
- **Kod sahibi kod düzenlemez.** Veri dosyaları geliştiricinin kolayca güncelleyeceği şekilde sade olmalı.
- Sahip Türkçe konuşur. Tüm metinler Türkçe.

## 6. Yaklaşımlar

| Yol | Artısı | Eksisi |
|---|---|---|
| **Astro (seçildi)** | Turnuva sayfaları veri dosyasından otomatik üretilir; statik HTML çıkar, hızlı ve SEO dostu; GitHub Actions ile otomatik yayın | Derleme adımı var (GitHub halleder) |
| Düz HTML/CSS/JS | Derleme yok, en basit | Her turnuva elle kopyalanan sayfa; ortak değişiklik her sayfada tekrar |
| React/Vite SPA | Esnek | Bu iş için ağır, SEO zayıf |

Sahip **Astro**'yu seçti.

## 7. Görsel yön (sahibin seçimleri)

- **Genel his: "Sinematik".** Koyu tema; oyunlar büyük, hareketli görsellerle öne çıkar. Marka rengi eski siteden gelen neon kırmızı/turuncu (#ff3e3e, #ff6b00 civarı) kalabilir.
- **Giriş (hero):** Tam ekran. 5 oyun sırayla geçer, her biri 5–8 sn'lik sessiz, döngüsel kısa video. Geçişte yumuşak yakınlaşma + solma, altta ilerleme çubuğu. Üstte "SNIPER ESPOR MERKEZİ" ve iki buton: **Yol Tarifi** (Google Maps) ve **WhatsApp**.
- **Oyun kartları:** "Resim + efekt" yöntemi. Görsel yavaşça yakınlaşır/kayar (Ken Burns), üstünde oyuna göre efekt (FPS: kıvılcım/nişangah; yarış: hız çizgileri; Minecraft/Roblox: küp parçacık; vb.). Masaüstünde kartın üstüne gelince kısa video oynayabilir.
- **Kaydırma animasyonları:** Bölümler ekrana girerken kayarak/parlayarak gelir.
- `prefers-reduced-motion` açık olan kullanıcıda animasyonlar sadeleşir.

Taslaklar: `.superpowers/brainstorm/` altında (`hareket-tarzi.html`, `oyun-animasyon.html`).

## 8. Sayfalar ve bölümler

### Ana sayfa (`/`)
1. **Üst menü** (sabit): Logo · Oyunlar · Sistemler · Turnuvalar · Galeri · İletişim. Mobilde hamburger.
2. **Giriş:** Video döngülü 5 oyun: Valorant, League of Legends, CS2, Wolfteam, Assetto Corsa.
3. **Oyunlarımız:** 13 oyun kartı (liste aşağıda).
4. **Sistemler:** Platinum, Gold, Direksiyon Seti fiyat kartları + donanım. Direksiyon kartında yarış oyunları gösterilir.
5. **Turnuva arşivi önizleme:** Son turnuvalar kartları → turnuva sayfası; "Tüm turnuvalar" linki.
6. **Galeri:** Kafeden fotoğraflar.
7. **İletişim:** Adres, gömülü harita, telefon, saatler, WhatsApp butonu.
8. **Alt bilgi.**
Ayrıca sağ altta sabit WhatsApp butonu.

### Turnuvalar listesi (`/turnuvalar/`)
Tüm turnuvalar, yeniden eskiye.

### Turnuva sayfası (`/turnuvalar/<kısa-ad>/`)
Eski sayfadaki tüm özellikler korunur, görünüm yeni siteye uyarlanabilir:
- Üst kısım: başlık, açıklama, tarih, saat, durum (Tamamlandı vb.).
- **MVP kartı:** fotoğraf, isim, öldürme/ölüm (ve varsa diğer).
- **Liderlik tablosu:** sıralama kuralı metni; ilk 3 görünür, "Tüm sıralamayı gör" ile tamamı açılır. Her satır K/D/A.
- **Turnuva tablosu (bracket):** Deathmatch grupları (oyuncu K/D/A) → grup finalistleri → 5v5 final takımları (şampiyon / 2. takım).
- **Final istatistikleri tablosu:** Oyuncu, K/D/A, İlk kan, Spike kurma, Spike imha; takım takım.
- **Medya galerisi:** fotoğraf + video; tıklayınca büyük görüntü (lightbox).
- "Turnuvalara dön" linki.

Turnuva formatı ileride farklı olabilir (ör. başka oyun). Veri modeli bölümleri **isteğe bağlı** tutmalı: bir turnuvada bracket yoksa o bölüm hiç görünmez.

### 404 sayfası
Basit, temaya uygun.

## 9. İçerik

### Oyunlar (13)
Valorant, League of Legends, Wolfteam, Minecraft, CS2, Counter-Strike 1.5 / 1.6, GTA V, Roblox, Euro Truck Simulator 2, Assetto Corsa, Forza Horizon 6, DiRT Rally 2.0.
Yarış/sürüş (direksiyon setiyle): Assetto Corsa, Forza Horizon 6, DiRT Rally 2.0, ETS 2.
Giriş videosu olanlar: Valorant, League of Legends, CS2, Wolfteam, Assetto Corsa.

### Sistemler (canlı siteden, 2026-12-20)
- **Platinum – 85 TL/saat:** Asus RTX 3060 12GB, 280Hz monitör, Ryzen 5 5600X, 16 GB RAM, 120mm sıvı soğutucu.
- **Gold – 80 TL/saat:** RX 580, 240Hz monitör, Ryzen 7 5700, GamePower Pro set.
- **Direksiyon Seti – 200 TL/saat:** Moza R3 profesyonel set, Huracan kokpit, Onvo 109 ekran TV. Sistem: RTX 3060, Ryzen 5 5600X, 32GB RAM, akvaryum kasa.

Not: Eski giriş metni "RTX serisi sistemler" diyordu ama Gold'da RX 580 var. Yeni metin donanımla çelişmemeli.

### Oyun görselleri ve videoları
Sahip bu işi geliştiriciye bıraktı. Kaynak: oyunların resmi fragmanları ve basın kitleri. Fragmanlardan 5–8 sn'lik sessiz klipler kesilir, web için sıkıştırılır. Her indirme öncesi dosya adı ve kaynak sahibe sorulur. Görsellerin hakları oyun firmalarına aittir; yalnızca oyunu tanıtmak için kullanılır.

### Galeri
Sadece eski sitedeki 3 fotoğraf (`galeri/1.jpeg`, `2.jpg`, `3.jpeg`). Yeni foto yok. Galeri bölümü 3 fotoğrafa göre tasarlanır (büyük, hareketli, dolu görünmeli; boş ızgara olmamalı).

### İletişim
- Instagram: https://www.instagram.com/sniperinternet/ (başka sosyal hesap yok)
- Adres: Osmangazi Mah. Polat Cad. No:10A-B, Sancaktepe/İstanbul
- Telefon / WhatsApp: 0539 331 49 83 (`https://wa.me/905393314983`)
- Saatler: Her gün 09:00 – 01:00, resmi ve dini bayramlar dahil açık.

### Marka
- Sekme ikonu: eski sitedeki ikon (şu an postimg'den yükleniyor; dosya adı farklı ama kafenin kendi ikonu). Repoya indirilip yerel dosya olarak kullanılacak.
- Logo: ayrı bir logo dosyası yok. *(Geliştirici kararı)* Eski sitedeki gibi nişangah ikonu + "SNIPER" yazısından oluşan bir metin logosu kullanılır. Open Graph görseli ve 404 sayfası da bundan üretilir.
- Taslak dosyaları (`.superpowers/brainstorm/.../content/hareket-tarzi.html`, `oyun-animasyon.html`) `.gitignore`'da; repoya girmez. Yön bu belgede yazılı olduğu için yeterli.

## 10. Veri modeli

İçerik Astro **content collections** (veya `src/data/` altında sade JSON/YAML) olarak tutulur:
- `games` – ad, kısa ad, kategori (fps/moba/yarış/sandbox…), efekt türü, görsel, (varsa) video, girişte gösterilsin mi + sırası.
- `systems` – ad, fiyat, donanım maddeleri, vurgulu mu.
- `site` – adres, telefon, saatler, harita linki, sosyal linkler.
- `tournaments` – her turnuva bir dosya: başlık, kısa ad, tarih, saat, durum, oyun, açıklama, MVP, liderlik tablosu, bracket (gruplar, finalistler, final takımları), final istatistikleri, medya listesi. Tüm alt bölümler isteğe bağlı.

Turnuva medyası `public/turnuvalar/<kısa-ad>/` altında durur.

## 11. Eski siteden taşınacaklar

Kaynak: `OmurBektas/sniperespormerkezi-website`
- `turnuva-15-kasim-2026.html` ve `turnuva-8-mart-2026.html` içindeki tüm veri (sayfaların içine gömülü; Firebase'e bağlı değil).
- `turnuva_resimler/` altındaki tüm fotoğraf, video ve MVP görselleri.
- `galeri/` altındaki 3 fotoğraf.
- Sistem ve fiyat bilgileri (Firebase'den geliyordu; yukarıda yazıldı).
Eski repo public, erişilebilir. Turnuva medyası toplam ~51 MB, en büyük dosya 17 MB (video). GitHub sınırlarının (100 MB/dosya, ~1 GB site) çok altında; dış barındırma gerekmez. Videolar yine de web için yeniden sıkıştırılabilir.
Taşıma sonrası her turnuva için eski ve yeni sayfa yan yana karşılaştırılıp veri eksiksiz mi kontrol edilir.

## 12. Teknik

- Astro (güncel sürüm), statik çıktı.
- Animasyonlar öncelikle CSS + küçük vanilla JS (IntersectionObserver). Ağır kütüphane gerekirse gerekçeyle eklenir.
- Videolar: kısa, sessiz, sıkıştırılmış (WebM + MP4), `poster` görselli, `preload="none"` / yalnızca görünürken oynar. Mobilde düşük çözünürlük.
- Görseller: Astro image ile optimize (WebP/AVIF), lazy load.
- SEO: başlık/açıklama, Open Graph görseli, `LocalBusiness` yapılandırılmış veri, sitemap, robots.
- Yayın: GitHub Actions → GitHub Pages. Domain bağlanana kadar `base` ayarı `/sniperespor-v2/`.
- Erişilebilirlik: klavye ile gezinme, alt metinler, yeterli kontrast.

## 13. Geliştiriciye bırakılanlar

- Tam renk paleti, font seçimi (eski sitede Chakra Petch + Inter vardı), boşluklar.
- Her oyuna hangi efektin geleceği.
- Bileşen yapısı, dosya düzeni.
- Turnuva sayfası görsel düzeni (özellikler korunmak şartıyla).
