export function whatsappUrl(phoneIntl: string, text?: string): string {
  const base = `https://wa.me/${phoneIntl}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
