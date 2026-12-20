/** Every URL in the app. Components link via these constants, never string literals. */
export const ROUTES = {
  login: '/entrar',
  home: '/',
  draw: '/sorteo',
  matches: '/actas',
  newMatch: '/actas/nueva',
  standings: '/clasificacion',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
