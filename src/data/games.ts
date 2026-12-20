export type Effect = 'sparks' | 'cubes' | 'speed' | 'glow';
export type Game = {
  slug: string;
  name: string;
  category: 'FPS' | 'MOBA' | 'Sandbox' | 'Açık Dünya' | 'Yarış' | 'Simülasyon';
  effect: Effect;
  /** Vurgu rengi: görsel yüklenmese bile kart/slayt bu renkte degrade gösterir. */
  accent: string;
  /** Giriş slaytı görseli (fragmandan kare, yatay). */
  image: string;
  /** Oyunun resmi kapak fotoğrafı (dikey 2:3), kartlarda kullanılır. */
  cover: string;
  /** Uzantısız klip yolu (.webm/.mp4): girişte ve kart üzerine gelince oynar. */
  clip: string;
  heroOrder?: number;
  racing?: boolean;
};

type Row = Omit<Game, 'image' | 'cover' | 'clip'>;

const rows: Row[] = [
  { slug: 'valorant', name: 'Valorant', category: 'FPS', effect: 'sparks', accent: '#ff4655', heroOrder: 1 },
  { slug: 'lol', name: 'League of Legends', category: 'MOBA', effect: 'glow', accent: '#c89b3c', heroOrder: 2 },
  { slug: 'cs2', name: 'CS2', category: 'FPS', effect: 'sparks', accent: '#de9b35', heroOrder: 3 },
  { slug: 'wolfteam', name: 'Wolfteam', category: 'FPS', effect: 'sparks', accent: '#8b5cf6', heroOrder: 4 },
  { slug: 'assetto-corsa', name: 'Assetto Corsa', category: 'Yarış', effect: 'speed', accent: '#e10600', heroOrder: 5, racing: true },
  { slug: 'minecraft', name: 'Minecraft', category: 'Sandbox', effect: 'cubes', accent: '#5daa3a' },
  { slug: 'cs16', name: 'Counter-Strike 1.5 / 1.6', category: 'FPS', effect: 'sparks', accent: '#d8b25a' },
  { slug: 'gta5', name: 'GTA V', category: 'Açık Dünya', effect: 'glow', accent: '#2fbf71' },
  { slug: 'roblox', name: 'Roblox', category: 'Sandbox', effect: 'cubes', accent: '#00a2ff' },
  { slug: 'ets2', name: 'Euro Truck Simulator 2', category: 'Simülasyon', effect: 'speed', accent: '#f6a400', racing: true },
  { slug: 'forza-horizon-6', name: 'Forza Horizon 6', category: 'Yarış', effect: 'speed', accent: '#ff2bd6', racing: true },
  { slug: 'dirt-rally-2', name: 'DiRT Rally 2.0', category: 'Yarış', effect: 'speed', accent: '#ff8a00', racing: true },
];

export const games: Game[] = rows.map((g) => ({
  ...g,
  image: `/oyunlar/${g.slug}.webp`,
  cover: `/oyunlar/kapak/${g.slug}.webp`,
  clip: `/oyunlar/${g.slug}`,
}));

export function heroGames(): Game[] {
  return games
    .filter((g) => g.heroOrder !== undefined)
    .sort((a, b) => a.heroOrder! - b.heroOrder!);
}
