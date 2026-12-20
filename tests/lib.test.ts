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

import { whatsappUrl } from '../src/lib/whatsapp';
import { games, heroGames } from '../src/data/games';
import { systems } from '../src/data/systems';
describe('sabit veri', () => {
  it('whatsapp linki', () => {
    expect(whatsappUrl('905393314983')).toBe('https://wa.me/905393314983');
    expect(whatsappUrl('905393314983', 'Merhaba, yer var mı?')).toBe('https://wa.me/905393314983?text=Merhaba%2C%20yer%20var%20m%C4%B1%3F');
  });
  it('12 oyun kartı, benzersiz slug, 5 giriş oyunu doğru sırada', () => {
    expect(games).toHaveLength(12);
    expect(new Set(games.map(g => g.slug)).size).toBe(games.length);
    expect(heroGames().map(g => g.slug)).toEqual(['valorant','lol','cs2','wolfteam','assetto-corsa']);
    expect(games.every(g => g.clip === `/oyunlar/${g.slug}` && g.cover === `/oyunlar/kapak/${g.slug}.webp`)).toBe(true);
  });
  it('fiyatlar', () => {
    expect(systems.map(s => [s.id, s.price])).toEqual([['platinum',85],['gold',80],['direksiyon',200]]);
  });
});

import { thumbOf, largeOf } from '../src/lib/tournament';
describe('turnuva görsel türevleri', () => {
  it('thumbOf / largeOf yolu eşler', () => {
    expect(thumbOf('/turnuvalar/x/galeri/2.jpeg')).toBe('/turnuvalar/x/galeri/thumb/2.webp');
    expect(largeOf('/turnuvalar/x/galeri/2.jpeg')).toBe('/turnuvalar/x/galeri/large/2.webp');
    expect(thumbOf('/turnuvalar/15-kasim-2026/mvp.png')).toBe('/turnuvalar/15-kasim-2026/thumb/mvp.webp');
    expect(largeOf('/turnuvalar/8-mart-2026/mvp.jpg')).toBe('/turnuvalar/8-mart-2026/large/mvp.webp');
  });
});
