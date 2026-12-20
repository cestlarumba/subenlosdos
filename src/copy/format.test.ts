import { copy } from './es';
import {
  formatDecreeDate,
  formatLongDate,
  formatPercent,
  formatShortDate,
  formatSigned,
  formatTime,
  formatWeekdayDate,
} from './format';

describe('format', () => {
  it('formats short dates like the mockups, without time-zone drift', () => {
    expect(formatShortDate('2026-12-17')).toBe('Jue 17 dic');
    expect(formatShortDate('2026-11-29')).toBe('Dom 29 nov');
    expect(formatShortDate('2026-12-17T23:45')).toBe('Jue 17 dic');
  });

  it('formats decree dates with a Roman month', () => {
    expect(formatDecreeDate(new Date(2026, 11, 20))).toBe('20 · XII · 2026');
    expect(formatDecreeDate(new Date(2027, 0, 3))).toBe('3 · I · 2027');
  });

  it('formats the home eyebrow date', () => {
    expect(formatWeekdayDate(new Date(2026, 11, 20))).toBe('Domingo, 20 de diciembre');
  });

  it('formats the time of a local date-time', () => {
    expect(formatTime('2026-12-17T09:05')).toBe('09:05');
  });

  it('formats long dates', () => {
    expect(formatLongDate('2026-11-29')).toBe('29 de noviembre');
  });

  it('formats percentages', () => {
    expect(formatPercent(2 / 3)).toMatch(/^67\s?%$/);
  });
});

describe('formatSigned', () => {
  it('uses a plus, a true minus sign, or a bare zero', () => {
    expect(formatSigned(11)).toBe('+11');
    expect(formatSigned(-7)).toBe('\u22127');
    expect(formatSigned(0)).toBe('0');
  });
});

describe('copy.matchEntry.missingList', () => {
  it('agrees in number and joins the last item with «y»', () => {
    expect(copy.matchEntry.missingList(['la pista'])).toBe('Falta la pista.');
    expect(copy.matchEntry.missingList(['las parejas', 'la pista', 'un resultado válido'])).toBe(
      'Faltan las parejas, la pista y un resultado válido.',
    );
  });
});
