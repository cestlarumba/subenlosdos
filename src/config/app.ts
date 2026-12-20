import { ROLES, type Role } from '@/domain/types';

/**
 * App-wide settings. Anything someone may want to tune without reading components lives here.
 * Environment variables are read only in src/config/ (enforced by ESLint).
 */

/** "local": JSON in data/ with fake auth. "supabase": the database (local Docker or cloud). */
export const DATA_SOURCES = ['local', 'supabase'] as const;
export type DataSource = (typeof DATA_SOURCES)[number];

function readDataSource(value: string | undefined): DataSource {
  const fallback: DataSource = 'local';
  return DATA_SOURCES.find((source) => source === value) ?? fallback;
}

/** Local Supabase logins, one button each on the login screen (see `supabase/seed.sql`). */
const DEV_LOGIN_DOMAIN = 'subenlosdos.local';
const DEV_LOGIN_USERS = [
  { user: 'miguel', name: 'Miguel' },
  { user: 'nete', name: 'Ñete' },
  { user: 'alvaro', name: 'Álvaro' },
  { user: 'maxi', name: 'Maxi' },
] as const;

export interface DevLogin {
  readonly name: string;
  readonly email: string;
}

/**
 * Local database only: with VITE_DEV_LOGIN_PASSWORD set, the login screen offers one button
 * per seeded player. Never set in the cloud, so production only shows Google.
 */
function readDevLogins(password: string | undefined) {
  if (!password) return null;
  const users: DevLogin[] = DEV_LOGIN_USERS.map(({ user, name }) => ({
    name,
    email: `${user}@${DEV_LOGIN_DOMAIN}`,
  }));
  return { password, users };
}

function readFakeRole(value: string | undefined): Role {
  return ROLES.find((role) => role === value) ?? 'admin';
}

/** Inicio layout tunables (docs/spec.md §4 Inicio). */
export const HOME = {
  /** Rows of «La tabla». */
  tableRows: 4,
  /** Emblem diameter next to the club name, in px. */
  emblemSize: 44,
} as const;

export const appConfig = {
  clubName: 'Suben los dos',
  foundedYear: 2026,
  locale: 'es-ES',
  dataSource: readDataSource(import.meta.env.VITE_DATA_SOURCE),
  /** Used when dataSource is "supabase". The publishable key is public by design (RLS guards data). */
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL ?? '',
    publishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '',
  },
  devLogins: readDevLogins(import.meta.env.VITE_DEV_LOGIN_PASSWORD),
  /**
   * Local phase only: the fake login always succeeds as this user (docs/spec.md §4).
   * Set VITE_FAKE_ROLE=member in .env.local to see the app as a non-admin.
   */
  fakeAuth: {
    userId: 'u-miguel',
    role: readFakeRole(import.meta.env.VITE_FAKE_ROLE),
  },
} as const;
