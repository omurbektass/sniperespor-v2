const EXTERNAL = /^(https?:|mailto:|tel:|#)/i;

/** İç yolu Astro base değeriyle birleştirir; dış linklere dokunmaz. */
export function withBase(path: string): string {
  if (EXTERNAL.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return `${base}/${path.replace(/^\/+/, '')}`;
}
