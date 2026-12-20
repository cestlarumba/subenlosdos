/**
 * Joins class names, skipping falsy ones. CSS Module lookups are typed `string | undefined`
 * (strict index access), so components pass them through here to get a plain string.
 */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
