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

export const appConfig = {
  clubName: 'Suben los dos',
  foundedYear: 2026,
  locale: 'es-ES',
  dataSource: readDataSource(import.meta.env.VITE_DATA_SOURCE),
} as const;
