/** Every URL in the app. Components link via these constants, never string literals. */
export const ROUTES = {
  login: '/entrar',
  home: '/',
  draw: '/sorteo',
  matches: '/actas',
  newMatch: '/actas/nueva',
  standings: '/clasificacion',
} as const;

/** Query parameters (shareable state in URLs). */
export const QUERY = {
  /** Actas filtered by player id. */
  player: 'jugador',
  /** Levantar acta settling this pending draw id. */
  draw: 'sorteo',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
