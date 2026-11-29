import { describe, expect, it } from 'vitest';
import {
  addDaysIso,
  buildBookingMessage,
  formatLongDate,
  formatMoney,
  parseIsoDate,
  todayIso,
  validateStay,
} from './booking';

const today = '2026-11-29';

describe('dates', () => {
  it('accepts real calendar days only', () => {
    expect(parseIsoDate('2026-12-07')).not.toBeNull();
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(parseIsoDate('2026-13-01')).toBeNull();
    expect(parseIsoDate('07/12/2026')).toBeNull();
  });

  it('adds days across months and years', () => {
    expect(addDaysIso('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDaysIso('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('reads today from the visitor calendar', () => {
    expect(todayIso(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });

  it('formats a long Spanish date without shifting the day', () => {
    expect(formatLongDate('2026-12-07')).toMatch(/7 de diciembre de 2026/);
  });
});

describe('validateStay', () => {
  it('counts nights', () => {
    expect(validateStay({ checkIn: '2026-12-07', checkOut: '2026-12-10', today })).toEqual({ ok: true, nights: 3 });
    expect(validateStay({ checkIn: '2026-12-30', checkOut: '2027-01-02', today })).toEqual({ ok: true, nights: 3 });
    expect(validateStay({ checkIn: today, checkOut: '2026-11-30', today })).toEqual({ ok: true, nights: 1 });
  });

  it('asks for missing dates', () => {
    expect(validateStay({ checkIn: '', checkOut: '', today })).toEqual({ ok: false, error: 'missingCheckIn' });
    expect(validateStay({ checkIn: '2026-12-07', checkOut: '', today })).toEqual({ ok: false, error: 'missingCheckOut' });
  });

  it('rejects past check-ins and stays that do not end after they start', () => {
    expect(validateStay({ checkIn: '2026-11-28', checkOut: '2026-12-01', today })).toEqual({ ok: false, error: 'checkInPast' });
    expect(validateStay({ checkIn: '2026-12-07', checkOut: '2026-12-07', today })).toEqual({ ok: false, error: 'checkOutNotAfter' });
    expect(validateStay({ checkIn: '2026-12-07', checkOut: '2026-12-05', today })).toEqual({ ok: false, error: 'checkOutNotAfter' });
    expect(validateStay({ checkIn: '2026-02-30', checkOut: '2026-12-05', today })).toEqual({ ok: false, error: 'invalidDate' });
  });
});

describe('booking message', () => {
  it('formats money with thousands separators', () => {
    expect(formatMoney(360, '$')).toBe('$360');
    expect(formatMoney(1200, '$')).toBe('$1,200');
  });

  it('lists every detail the business needs', () => {
    const message = buildBookingMessage({
      accommodation: 'Cabaña Alpina',
      checkIn: '2026-12-07',
      checkOut: '2026-12-10',
      nights: 3,
      total: 360,
      currency: '$',
      copy: {
        greeting: 'Hola, quisiera reservar:',
        accommodation: 'Alojamiento',
        checkIn: 'Entrada',
        checkOut: 'Salida',
        nights: 'Noches',
        total: 'Total estimado',
        closing: '¿Tienen disponibilidad?',
      },
    });
    const lines = message.split('\n');
    expect(lines[0]).toBe('Hola, quisiera reservar:');
    expect(message).toContain('• Alojamiento: Cabaña Alpina');
    expect(message).toMatch(/• Entrada: .*7 de diciembre de 2026/);
    expect(message).toMatch(/• Salida: .*10 de diciembre de 2026/);
    expect(message).toContain('• Noches: 3');
    expect(message).toContain('• Total estimado: $360');
    expect(lines.at(-1)).toBe('¿Tienen disponibilidad?');
  });
});
