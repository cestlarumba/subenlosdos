import { newSaveKey } from './saveKey';

describe('newSaveKey', () => {
  it('makes distinct UUID-v4-shaped keys', () => {
    const keys = new Set(Array.from({ length: 50 }, newSaveKey));
    expect(keys.size).toBe(50);
    for (const key of keys) {
      expect(key).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
  });
});
