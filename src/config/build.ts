/** Build information, injected at build time (see vite.config.ts). */
export const buildInfo = {
  stamp: __BUILD_STAMP__,
  date: __BUILD_DATE__,
} as const;
