export type StayError = 'missingCheckIn' | 'missingCheckOut' | 'invalidDate' | 'checkInPast' | 'checkOutNotAfter';
export type StayResult = { ok: true; nights: number } | { ok: false; error: StayError };

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Reads "YYYY-MM-DD" as a calendar day. Returns null for anything that is not a real date (e.g. 2026-02-30). */
export function parseIsoDate(value: string): number | null {
  const match = ISO_DATE.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const time = Date.UTC(year, month - 1, day);
  const date = new Date(time);
  const isRealDay = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return isRealDay ? time : null;
}

function toIso(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

/** Today in the visitor's own calendar, as "YYYY-MM-DD". */
export function todayIso(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDaysIso(value: string, days: number): string {
  const time = parseIsoDate(value);
  if (time === null) throw new RangeError(`Invalid date: ${value}`);
  return toIso(time + days * DAY_MS);
}

/** Calendar days are compared in UTC, so daylight saving changes never add or remove a night. */
export function validateStay(input: { checkIn: string; checkOut: string; today: string }): StayResult {
  if (!input.checkIn) return { ok: false, error: 'missingCheckIn' };
  if (!input.checkOut) return { ok: false, error: 'missingCheckOut' };
  const checkIn = parseIsoDate(input.checkIn);
  const checkOut = parseIsoDate(input.checkOut);
  const today = parseIsoDate(input.today);
  if (checkIn === null || checkOut === null || today === null) return { ok: false, error: 'invalidDate' };
  if (checkIn < today) return { ok: false, error: 'checkInPast' };
  if (checkOut <= checkIn) return { ok: false, error: 'checkOutNotAfter' };
  return { ok: true, nights: Math.round((checkOut - checkIn) / DAY_MS) };
}

/** "lunes, 7 de diciembre de 2026" */
export function formatLongDate(value: string, locale = 'es'): string {
  const time = parseIsoDate(value);
  if (time === null) throw new RangeError(`Invalid date: ${value}`);
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(time));
}

export function formatMoney(amount: number, currency: string): string {
  return `${currency}${amount.toLocaleString('en-US')}`;
}

export interface BookingMessageCopy {
  greeting: string;
  accommodation: string;
  checkIn: string;
  checkOut: string;
  nights: string;
  total: string;
  closing: string;
}

export interface BookingMessageInput {
  accommodation: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  total: number;
  currency: string;
  copy: BookingMessageCopy;
  dateLocale?:string;
}

/** Plain text message that is sent to WhatsApp. Line breaks become %0A when the link is built. */
export function buildBookingMessage(input: BookingMessageInput): string {
  const { copy } = input;
  return [
    copy.greeting,
    '',
    `• ${copy.accommodation}: ${input.accommodation}`,
    `• ${copy.checkIn}: ${formatLongDate(input.checkIn, input.dateLocale)}`,
    `• ${copy.checkOut}: ${formatLongDate(input.checkOut, input.dateLocale)}`,
    `• ${copy.nights}: ${input.nights}`,
    `• ${copy.total}: ${formatMoney(input.total, input.currency)}`,
    '',
    copy.closing,
  ].join('\n');
}
