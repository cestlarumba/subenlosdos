/**
 * Locale-aware formatting for display. Dates arrive as local `YYYY-MM-DD` or
 * `YYYY-MM-DDTHH:mm` (no time zone, docs/spec.md §2), so nothing shifts across zones.
 */
import { LOCALE } from './es';

function localDate(isoDate: string): Date {
  const [year = 0, month = 1, day = 1] = isoDate.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);

const shortFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const longFormat = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' });
const weekdayFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

/** «Jue 17 dic» */
export function formatShortDate(isoDate: string): string {
  const parts = shortFormat.formatToParts(localDate(isoDate));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value.replace('.', '') ?? '';
  return `${capitalize(part('weekday'))} ${part('day')} ${part('month')}`;
}

/** «17 de diciembre» */
export function formatLongDate(isoDate: string): string {
  return longFormat.format(localDate(isoDate));
}

/** «19:30» from a local date-time (24-hour, as written). */
export function formatTime(localDateTime: string): string {
  return localDateTime.slice(11, 16);
}

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

/** «20 · XII · 2026», the decree's official date style. */
export function formatDecreeDate(date: Date): string {
  const month = ROMAN_MONTHS[date.getMonth()] ?? '';
  return `${String(date.getDate())} · ${month} · ${String(date.getFullYear())}`;
}

/** «Domingo, 20 de diciembre» */
export function formatWeekdayDate(date: Date): string {
  return capitalize(weekdayFormat.format(date));
}

/** «67 %» from a 0–1 rate. */
export function formatPercent(rate: number): string {
  return new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 0 }).format(rate);
}

/** «+11», «−7» (true minus sign), «0». */
export function formatSigned(value: number): string {
  if (value > 0) return `+${String(value)}`;
  if (value < 0) return `\u2212${String(Math.abs(value))}`;
  return '0';
}
