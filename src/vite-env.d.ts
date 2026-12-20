/// <reference types="vite/client" />

/** Injected by vite.config.ts at build time. Read through src/config/build.ts. */
declare const __BUILD_STAMP__: string;
declare const __BUILD_DATE__: string;

interface ImportMetaEnv {
  readonly VITE_DATA_SOURCE?: string;
  readonly VITE_FAKE_ROLE?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_DEV_LOGIN_PASSWORD?: string;
  /** Tests only: "1" runs the integration tests against the local database. */
  readonly SUPABASE_IT?: string;
}
