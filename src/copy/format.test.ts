import { formatLongDate, formatPercent, formatShortDate, formatSigned } from './format';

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

describe('formatSigned', () => {
  it('uses a plus, a true minus sign, or a bare zero', () => {
    expect(formatSigned(11)).toBe('+11');
    expect(formatSigned(-7)).toBe('\u22127');
    expect(formatSigned(0)).toBe('0');
  });
});
