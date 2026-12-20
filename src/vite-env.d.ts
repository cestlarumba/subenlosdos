/// <reference types="vite/client" />

/** Injected by vite.config.ts at build time. Read through src/config/build.ts. */
declare const __BUILD_STAMP__: string;
declare const __BUILD_DATE__: string;

interface ImportMetaEnv {
  readonly VITE_DATA_SOURCE?: string;
  readonly VITE_FAKE_ROLE?: string;
}
