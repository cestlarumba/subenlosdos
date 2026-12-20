/**
 * A random key per draft or decree, sent with the save: a retry after a lost reply returns
 * the record already saved instead of a duplicate.
 *
 * Uses getRandomValues, not randomUUID: the latter only exists on HTTPS or localhost, and
 * the app is also opened from a phone on the local network (plain http://<ip>).
 */
export function newSaveKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  // UUID v4 layout: version 4, variant 10xx.
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
