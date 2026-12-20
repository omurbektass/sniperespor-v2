export function kda(p: { k: number; d: number; a: number }): string {
  return `${p.k} / ${p.d} / ${p.a}`;
}

export function leaderMetric(e: { k: number; acs?: number }): {
  label: 'ÇATIŞMA SKORU' | 'ÖLDÜRME';
  value: number;
} {
  return e.acs !== undefined
    ? { label: 'ÇATIŞMA SKORU', value: e.acs }
    : { label: 'ÖLDÜRME', value: e.k };
}

export function sortByDateDesc<T extends { data: { date: string } }>(list: T[]): T[] {
  return [...list].sort((a, b) => b.data.date.localeCompare(a.data.date));
}

const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

export function formatDateTR(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** `/a/b/2.jpeg` → `/a/b/<dir>/2.webp` (scripts/make-thumbs.ps1 üretir). */
function derived(src: string, dir: 'thumb' | 'large'): string {
  const i = src.lastIndexOf('/');
  const name = src.slice(i + 1).replace(/\.[^.]+$/, '');
  return `${src.slice(0, i)}/${dir}/${name}.webp`;
}
/** En fazla 800 px genişlikte küçük WebP (kart, küçük resim). */
export const thumbOf = (src: string): string => derived(src, 'thumb');
/** En fazla 1920 px genişlikte büyük WebP (lightbox). */
export const largeOf = (src: string): string => derived(src, 'large');
