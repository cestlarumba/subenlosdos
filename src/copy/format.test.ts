import { formatLongDate, formatPercent, formatShortDate } from './format';

describe('format', () => {
  it('formats short dates like the mockups, without time-zone drift', () => {
    expect(formatShortDate('2026-12-17')).toBe('Jue 17 dic');
    expect(formatShortDate('2026-11-29')).toBe('Dom 29 nov');
  });

  it('formats long dates', () => {
    expect(formatLongDate('2026-11-29')).toBe('29 de noviembre');
  });

  it('formats percentages', () => {
    expect(formatPercent(2 / 3)).toMatch(/^67\s?%$/);
  });
});
