import { ROLES, type Role } from '@/domain/types';

/**
 * App-wide settings. Anything someone may want to tune without reading components lives here.
 * Environment variables are read only in src/config/ (enforced by ESLint).
 */

export const DATA_SOURCES = ['local'] as const;
export type DataSource = (typeof DATA_SOURCES)[number];

function readDataSource(value: string | undefined): DataSource {
  const fallback: DataSource = 'local';
  return DATA_SOURCES.find((source) => source === value) ?? fallback;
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
  /**
   * Local phase only: the fake login always succeeds as this user (docs/spec.md §4).
   * Set VITE_FAKE_ROLE=member in .env.local to see the app as a non-admin.
   */
  fakeAuth: {
    userId: 'u-miguel',
    role: readFakeRole(import.meta.env.VITE_FAKE_ROLE),
  },
} as const;
