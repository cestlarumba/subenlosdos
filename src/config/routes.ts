/** Every URL in the app. Components link via these constants, never string literals. */
export const ROUTES = {
  login: '/entrar',
  home: '/',
  draw: '/sorteo',
  matches: '/actas',
  newMatch: '/actas/nueva',
  editMatch: '/actas/:id/corregir',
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

/** Link to one acta in the list (the card's id is the match id). */
export const matchHref = (id: string) => `${ROUTES.matches}#${encodeURIComponent(id)}`;

/** Corregir acta for one acta. */
export const editMatchHref = (id: string) =>
  ROUTES.editMatch.replace(':id', encodeURIComponent(id));

/** Levantar acta prefilled from a pending draw. */
export const newMatchFromDraw = (drawId: string) =>
  `${ROUTES.newMatch}?${QUERY.draw}=${encodeURIComponent(drawId)}`;
