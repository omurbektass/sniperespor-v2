import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { parse } from 'yaml';
import { tournamentSchema } from '../src/lib/tournament-schema';
import { games, heroGames } from '../src/data/games';
import { kda, leaderMetric, sortByDateDesc, formatDateTR, thumbOf, largeOf } from '../src/lib/tournament';

const slugs = ['8-mart-2026', '15-kasim-2026'];
function load(slug: string): any {
  const raw = parse(fs.readFileSync(`src/content/turnuvalar/${slug}.yaml`, 'utf8'));
  return tournamentSchema.parse(raw);
}

describe('turnuva verisi', () => {
  it('8 Mart verisi', () => {
    const t = load('8-mart-2026');
    expect(t.mvp).toMatchObject({ name: '愛してます', kills: 24, deaths: 15, acs: 310 });
    expect(t.leaderboard.entries.map((e: any) => e.acs)).toEqual([310, 288, 285]);
    expect(t.bracket.groups.map((g: any) => g.players.length)).toEqual([10, 10]);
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
    expect(t.finalStats.teams.map((x: any) => x.players.length)).toEqual([5, 5]);
    expect(t.finalStats.teams[0].players[3]).toEqual({ name: 'ezra', k: 11, d: 16, a: 8, firstBlood: 1, plants: 12, defuses: 0 });
  });
  it('her medya dosyası public/ altında var', () => {
    for (const s of slugs) {
      const t = load(s);
      const paths = [t.mvp.image, ...t.media.map((m: any) => m.src)];
      expect(paths.length).toBeGreaterThan(1);
      for (const p of paths) expect(fs.existsSync('public' + p), p).toBe(true);
    }
  });
  it('her görselin thumb ve large WebP türevi var ve hafif', () => {
    for (const s of slugs) {
      const t = load(s);
      const imgs = [t.mvp.image, ...t.media.filter((m: any) => m.type === 'image').map((m: any) => m.src)];
      for (const p of imgs) for (const [d, max] of [[thumbOf(p), 150_000], [largeOf(p), 600_000]] as const) {
        expect(fs.existsSync('public' + d), d).toBe(true);
        expect(fs.statSync('public' + d).size, d).toBeLessThan(max);
      }
    }
  });
  it('yardımcılar', () => {
    const withAcs: { name: string; k: number; d: number; a: number; acs?: number } = { name: 'x', k: 24, d: 15, a: 1, acs: 310 };
    const noAcs: { name: string; k: number; d: number; a: number; acs?: number } = { name: 'x', k: 27, d: 16, a: 3 };
    expect(kda({ k: 27, d: 16, a: 3 })).toBe('27 / 16 / 3');
    expect(leaderMetric(withAcs)).toEqual({ label: 'ÇATIŞMA SKORU', value: 310 });
    expect(leaderMetric(noAcs)).toEqual({ label: 'ÖLDÜRME', value: 27 });
    expect(formatDateTR('2026-03-08')).toBe('8 Mart 2026');
    expect(formatDateTR('2026-11-15')).toBe('15 Kasım 2026');
    const l = [{ data: { date: '2026-03-08' } }, { data: { date: '2026-11-15' } }];
    expect(sortByDateDesc(l).map((x) => x.data.date)).toEqual(['2026-11-15', '2026-03-08']);
    expect(l[0].data.date).toBe('2026-03-08');
  });
});

describe('oyun medyası', () => {
  it('her oyunun görseli, giriş oyunlarının klibi var ve küçük', () => {
    for (const g of games) expect(fs.existsSync(`public/oyunlar/${g.slug}.webp`)).toBe(true);
    for (const g of heroGames()) for (const ext of ['mp4', 'webm']) {
      const f = `public/oyunlar/${g.slug}.${ext}`;
      expect(fs.existsSync(f)).toBe(true);
      expect(fs.statSync(f).size).toBeLessThan(3_000_000);
    }
  });
  it('giriş dışı oyunların klibi yok (yavaş bağlantı)', () => {
    for (const g of games.filter((x) => !x.heroOrder))
      for (const ext of ['mp4', 'webm']) expect(fs.existsSync(`public/oyunlar/${g.slug}.${ext}`), `${g.slug}.${ext}`).toBe(false);
  });
});
