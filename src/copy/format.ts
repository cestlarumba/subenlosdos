/** Locale-aware formatting for display. Dates arrive as `YYYY-MM-DD` (no time zone). */
import { LOCALE } from './es';

function localDate(isoDate: string): Date {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);

const shortFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const longFormat = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' });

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
