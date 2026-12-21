const address = 'Osmangazi Mah. Polat Cad. No:10A-B, Sancaktepe/İstanbul';
const query = encodeURIComponent(`Sniper Espor Merkezi, ${address}`);

export const site = {
  name: 'Sniper Espor Merkezi',
  phoneDisplay: '0539 331 49 83',
  phoneIntl: '905393314983',
  address,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${query}`,
  mapsEmbedUrl: `https://maps.google.com/maps?q=${query}&output=embed`,
  hours: 'Her gün 09:00 – 01:00',
  hoursNote: 'Resmi ve dini bayramlar dahil açık',
  instagram: 'https://www.instagram.com/sniperinternet/',
  instagramHandle: '@sniperinternet',
  /** Turnuva duyurularının paylaşıldığı WhatsApp grubu. */
  whatsappGroup: 'https://chat.whatsapp.com/JH78La7YmeoLPZikssWB4N',
  openingHoursSpec: 'Mo-Su 09:00-01:00',
  // true yapılırsa site Google'dan gizlenir (her sayfaya noindex). Asıl domainde false.
  searchHidden: false,
} as const;
