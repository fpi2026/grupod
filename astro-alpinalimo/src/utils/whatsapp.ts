/** Keeps only digits so "+503 7000 0000" and "50370000000" produce the same link. */
export function normalizeWhatsAppNumber(number: string): string {
  const digits = number.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    throw new RangeError('WhatsApp number must have 8 to 15 digits, including the country code.');
  }
  return digits;
}

/** Direct chat link. wa.me opens the app on mobile and WhatsApp Web on desktop. */
export function getWhatsAppUrl(number: string, message = ''): string {
  const base = `https://wa.me/${normalizeWhatsAppNumber(number)}`;
  const text = message.trim();
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
