import { cx } from './cx';

describe('cx', () => {
  it('joins truthy class names and skips the rest', () => {
    expect(cx('a', undefined, false, null, '', 'b')).toBe('a b');
  });

  it('returns an empty string when nothing applies', () => {
    expect(cx(undefined, false)).toBe('');
  });
});
