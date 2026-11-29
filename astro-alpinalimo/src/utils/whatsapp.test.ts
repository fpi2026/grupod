import { describe, expect, it } from 'vitest';
import { getWhatsAppUrl, normalizeWhatsAppNumber } from './whatsapp';

describe('WhatsApp link', () => {
  it('keeps only digits from the number', () => {
    expect(normalizeWhatsAppNumber('+503 7000-0000')).toBe('50370000000');
  });

  it('builds a wa.me link with an encoded message', () => {
    expect(getWhatsAppUrl('50370000000', 'Hola, ¿están abiertos?')).toBe(
      'https://wa.me/50370000000?text=Hola%2C%20%C2%BFest%C3%A1n%20abiertos%3F',
    );
  });

  it('omits the text parameter when there is no message', () => {
    expect(getWhatsAppUrl('50370000000', '  ')).toBe('https://wa.me/50370000000');
  });

  it('rejects numbers that cannot be dialed', () => {
    expect(() => normalizeWhatsAppNumber('123')).toThrow(/digits/i);
    expect(() => normalizeWhatsAppNumber('1234567890123456')).toThrow(/digits/i);
  });
});
