/**
 * Every user-facing string. Spanish only (brief.md). Components never hard-code copy.
 * Templates are functions so wording stays here, not in components.
 */
import type { ClauseId } from '@/config/rules';

const clauseLabels: Record<ClauseId, string> = {
  'golden-point': 'Punto de oro',
  'loser-pays': 'El que pierde paga',
  none: 'Sin cláusula',
  'b-starts-1-0': 'Empieza 1–0 la B',
};

/** Locale for dates and numbers. */
export const LOCALE = 'es-ES';

const plural = (n: number, one: string, many: string) => `${String(n)} ${n === 1 ? one : many}`;

export const copy = {
  common: {
    established: 'EST. 2026 (POR FIN)',
    privateClub: 'Club privado · Solo socios',
    emblemAlt: 'Escudo de Suben los dos',
  },
  placeholder: {
    title: 'Suben los dos',
    body: 'Aún no hay actas. Nadie ha subido los dos hoy.',
    matchCount: (count: number) =>
      count === 1 ? '1 acta en el libro.' : `${count} actas en el libro.`,
    loading: 'Abriendo el libro de actas…',
    loadError: 'No se pudo abrir el libro de actas.',
  },
  nav: {
    label: 'Secciones',
    home: 'Inicio',
    draw: 'Sorteo',
    matches: 'Actas',
    standings: 'Clasificación',
    back: 'Volver',
  },
  login: {
    signIn: 'Entrar con Google',
    signingIn: 'Entrando…',
    membersOnly: 'Solo para los cuatro de siempre. Si no te han invitado, la puerta sigue cerrada.',
    signInError: 'No se pudo entrar. Inténtalo otra vez.',
  },
  session: {
    checking: 'Comprobando el carné de socio…',
  },
  pages: {
    home: { eyebrow: 'Club privado', title: 'Inicio' },
    draw: { eyebrow: 'El Sorteo', title: 'Decreto oficial' },
    matches: { eyebrow: 'Libro de actas', title: 'Actas' },
    standings: { eyebrow: 'Temporada', title: 'Clasificación' },
    newMatch: { eyebrow: 'Presidencia', title: 'Levantar acta' },
    comingSoon: 'En obras. La Junta trabaja en ello.',
  },
  teams: {
    pair: (first: string, second: string) => `${first} & ${second}`,
    unknownPlayer: 'Socio desconocido',
  },
  clauses: clauseLabels,
  matches: {
    filterLabel: 'Filtrar por jugador',
    all: 'Todos',
    add: 'Levantar acta',
    actaNumber: (n: number) => `ACTA Nº ${String(n)}`,
    summaryAll: (count: number, since: string) =>
      `${plural(count, 'acta', 'actas')} · desde el ${since}`,
    summaryPlayer: (count: number, name: string, wins: number, losses: number) =>
      `${plural(count, 'acta', 'actas')} de ${name} · ${plural(wins, 'ganada', 'ganadas')}, ${plural(losses, 'perdida', 'perdidas')}`,
    empty: 'Aún no hay actas. Nadie ha subido los dos hoy.',
    emptyForPlayer: (name: string) => `${name} todavía no figura en ninguna acta.`,
    loading: 'Abriendo el libro de actas…',
    loadError: 'No se pudo abrir el libro de actas.',
    /** Spoken summary of a match card's score grid. */
    spokenResult: (winners: string, losers: string, score: string) =>
      `Ganan ${winners} a ${losers}: ${score}.`,
    spokenSet: (winnerGames: number, loserGames: number) =>
      `${String(winnerGames)}–${String(loserGames)}`,
    tiebreak: (first: number, second: number) => `tie-break ${String(first)}–${String(second)}`,
    tiebreakLabel: 'Puntos del tie-break',
  },
  pwa: {
    updateAvailable: 'Hay una versión nueva del club.',
    updateAction: 'Actualizar',
    dismiss: 'Ahora no',
  },
  build: {
    label: (stamp: string) => `Versión ${stamp}`,
  },
} as const;
