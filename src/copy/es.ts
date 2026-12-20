/**
 * Every user-facing string. Spanish only (brief.md). Components never hard-code copy.
 * Templates are functions so wording stays here, not in components.
 */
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
  draw: {
    loading: 'Preparando el bombo…',
    loadError: 'No se pudo preparar el sorteo. Prueba a recargar.',
    needPlayers: (needed: number, found: number) =>
      `El sorteo necesita ${String(needed)} socios; hay ${String(found)}.`,
    modeLabel: 'Modo del sorteo',
    modes: { leastPlayed: 'Menos repetidas', random: 'Al azar', manual: 'A dedo' },
    extras: 'Con extras: lados, saque y cláusula',
    manualLabel: 'Elige la Pareja A',
    manualPrompt: 'Marca a los dos socios de la Pareja A. El resto, Pareja B.',
    decreeNumber: (n: number) => `DECRETO Nº ${String(n)}`,
    preamble: 'Por la presente, y sin derecho a réplica, se dispone:',
    pairs: { A: 'Pareja A', B: 'Pareja B' },
    drive: 'derecha',
    backhand: 'revés',
    server: 'Saca primero',
    sidePick: 'Elige lado',
    clause: 'Cláusula especial',
    noClause: 'Sin cláusula',
    signed: 'Firmado: la Junta',
    playedLead: 'Este emparejamiento se ha jugado',
    times: (n: number) => plural(n, 'vez', 'veces'),
    modeNotes: {
      leastPlayed: 'El bombo favorece al menos visto.',
      random: 'El bombo no tiene memoria.',
      manual: 'A dedo, como en los viejos tiempos.',
    },
    reroll: 'Volver a sortear',
    accept: 'Aceptar sorteo',
    acceptSoon: 'Guardar sorteos llegará con el archivo del club.',
  },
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
    superTiebreak: (first: number, second: number) =>
      `súper tie-break ${String(first)}–${String(second)}`,
    when: (date: string, time: string) => `${date} · ${time}`,
    unknownPlace: 'Pista desconocida',
  },
  standings: {
    tableCaption: 'Clasificación de socios',
    columns: {
      position: 'Pos.',
      player: 'Socio',
      winRate: '%',
      record: 'G–P',
      sets: 'Sets',
      games: 'Juegos',
      streak: 'Racha',
    },
    columnLabels: {
      position: 'Posición',
      winRate: 'Porcentaje de victorias',
      record: 'Ganados y perdidos',
      sets: 'Sets ganados y perdidos',
      games: 'Diferencia de juegos',
      streak: 'Racha actual',
    },
    streak: (kind: 'win' | 'loss', length: number) =>
      `${kind === 'win' ? 'G' : 'P'}${String(length)}`,
    streakSpoken: (kind: 'win' | 'loss', length: number) =>
      kind === 'win'
        ? plural(length, 'victoria seguida', 'victorias seguidas')
        : plural(length, 'derrota seguida', 'derrotas seguidas'),
    noStreak: '—',
    duosTitle: 'Parejas',
    duoRecord: (wins: number, losses: number) => `${String(wins)}–${String(losses)}`,
    duoUnplayed: 'Sin estrenar',
    awardsTitle: 'Distinciones del club',
    empty: 'Aún no hay actas. La clasificación empieza con la primera.',
    loading: 'Consultando la clasificación…',
    loadError: 'No se pudo cargar la clasificación.',
  },
  awards: {
    'best-duo': {
      title: 'Química de club',
      reason: (wins: number, losses: number) =>
        `La pareja que más gana: ${String(wins)}–${String(losses)}.`,
    },
    'decider-king': {
      title: 'Rey del tercer set',
      reason: (won: number, played: number) =>
        won === played
          ? `${plural(played, 'tercer set', 'terceros sets')}, ${plural(won, 'victoria', 'victorias')}. Nervios de acero.`
          : `${plural(won, 'tercer set ganado', 'terceros sets ganados')} de ${String(played)}. Nervios de acero.`,
    },
    'worst-duo': {
      title: 'Pareja maldita',
      reason: (wins: number, losses: number) =>
        `${String(wins)}–${String(losses)} juntos. La Junta no lo olvida.`,
    },
    'losing-streak': {
      title: 'Cañas pendientes',
      reason: (length: number) =>
        `${plural(length, 'acta seguida', 'actas seguidas')} perdiendo. La ronda es suya.`,
    },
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
