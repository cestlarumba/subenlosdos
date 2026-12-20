/**
 * Every user-facing string. Spanish only (brief.md). Components never hard-code copy.
 * Templates are functions so wording stays here, not in components.
 */
/** Locale for dates and numbers. */
export const LOCALE = 'es-ES';

/** Capitalised number words for small counts (feminine where it matters: «actas»). */
const countWords = [
  'Ninguna',
  'Una',
  'Dos',
  'Tres',
  'Cuatro',
  'Cinco',
  'Seis',
  'Siete',
  'Ocho',
  'Nueve',
  'Diez',
];

const plural = (n: number, one: string, many: string) => `${String(n)} ${n === 1 ? one : many}`;

export const copy = {
  common: {
    established: 'EST. 2026 (POR FIN)',
    privateClub: 'Club privado · Solo socios',
    emblemAlt: 'Escudo de Suben los dos',
    clubName: 'Suben los dos',
  },
  home: {
    loading: 'Abriendo el libro de actas…',
    loadError: 'No se pudo abrir el libro de actas. Prueba a recargar.',
    greeting: (name: string) => `Buenas, ${name}.`,
    /** Used when the signed-in account isn't linked to a player. */
    fallbackName: 'socio',
    empty: 'Aún no hay actas. Nadie ha subido los dos hoy.',
    /** «Seis actas levantadas…»: words up to ten, digits after. */
    summary: (count: number) => {
      const amount =
        count === 1
          ? 'Un acta levantada'
          : `${countWords[count] ?? String(count)} actas levantadas`;
      return `${amount}. Nadie ha dimitido todavía.`;
    },
    draw: 'Sortear parejas y saque',
    newMatch: 'Levantar acta',
    presidentBadge: 'Presidente',
    pendingTitle: (n: number) => `Sorteo pendiente · decreto nº ${String(n)}`,
    versus: (a: string, b: string) => `${a} contra ${b}`,
    recordDraw: 'Levantar acta con este sorteo',
    removeDraw: (n: number) => ({
      action: 'Anular sorteo',
      question: `¿Anular el decreto nº ${String(n)}? No se puede deshacer.`,
      confirm: 'Sí, anular',
      cancel: 'Cancelar',
      working: 'Anulando…',
      error: 'No se pudo anular. Inténtalo otra vez.',
    }),
    latest: 'Última acta',
    seeMatch: 'Ver en el libro',
    table: 'La tabla',
    seeTable: 'Ver todo',
    /** Rotating footer wink (brief.md): one per day, in order. Add or edit freely. */
    wink: (text: string) => `«${text}»`,
    winks: [
      'Y se cae el de enmedio.',
      'La pared también juega.',
      'Aquí nadie sube solo.',
      'El que pierde, invita. Lo dice el reglamento.',
    ],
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
    /** Local database only (VITE_DEV_LOGIN_PASSWORD). */
    devAs: (name: string) => `Entrar como ${name}`,
    devNote: 'Base de datos local: elige con quién entrar.',
  },
  session: {
    checking: 'Comprobando el carné de socio…',
  },
  pages: {
    draw: { eyebrow: 'El Sorteo', title: 'Decreto oficial' },
    matches: { eyebrow: 'Libro de actas', title: 'Actas' },
    standings: { eyebrow: 'Temporada', title: 'Clasificación' },
    newMatch: { title: 'Levantar acta' },
    editMatch: { title: 'Corregir acta' },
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
    manualLabel: 'Parejas a dedo',
    manualPrompt: 'Coloca a cada socio en su pareja y su lado.',
    manualIncomplete: 'Falta colocar a algún socio.',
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
      leastPlayed: 'Sale el menos visto. Si empatan, decide el bombo.',
      random: 'El bombo no tiene memoria.',
      manual: 'A dedo, como en los viejos tiempos.',
    },
    reroll: 'Volver a sortear',
    accept: 'Aceptar sorteo',
    accepting: 'Sellando decreto…',
    acceptError: 'No se pudo guardar el sorteo. Inténtalo otra vez.',
    accepted: (n: number) => `Decreto nº ${String(n)} aceptado`,
    acceptedNote: 'Queda pendiente hasta que se levante su acta.',
  },
  lineup: {
    prompt: 'Elige socio',
    sides: { drive: 'Derecha', backhand: 'Revés' },
    player: (n: number) => `Socio ${String(n)}`,
    slotLabel: (pair: string, slot: string) => `${pair}, ${slot}`,
  },
  matchEntry: {
    eyebrow: (number: number, date: string) => `Acta nº ${String(number)} · ${date}`,
    loading: 'Preparando el libro de actas…',
    loadError: 'No se pudo preparar el acta. Prueba a recargar.',
    originLabel: 'Origen del acta',
    manual: 'A mano',
    fromDraw: (n: number) => `Decreto nº ${String(n)}`,
    teamsLabel: 'Parejas',
    teamsHint: 'Elige quién juega en cada pareja.',
    teamsLocked: 'Parejas fijadas por el decreto.',
    pendingTeam: 'Por decidir',
    playedAt: 'Fecha y hora',
    place: 'Pista',
    placePrompt: 'Elige pista',
    formatLabel: 'Tercer set',
    formats: { full: 'Set completo', superTiebreak: 'Súper tie-break' },
    setLabel: (index: number) => `Set ${String(index + 1)}`,
    superTiebreakLabel: 'Súper TB',
    tiebreakLabel: (index: number) => `Tie-break del set ${String(index + 1)} (opcional)`,
    tiebreakPoints: (team: string) => `Puntos del tie-break de la ${team}`,
    decrease: (team: string) => `Restar a la ${team}`,
    increase: (team: string) => `Sumar a la ${team}`,
    addThirdSet: 'Añadir tercer set',
    removeThirdSet: 'Quitar tercer set',
    resultLabel: 'Resultado',
    verdict: {
      pending: 'Falta decidir',
      invalid: 'Algún set no cuadra',
      needsThirdSet: '1–1: toca tercer set',
      won: (winners: string, won: number, lost: number) =>
        `Ganan ${winners} ${String(won)}–${String(lost)}`,
    },
    clause: 'Cláusula especial',
    note: 'Observaciones para el acta (opcional)',
    notePlaceholder: 'Ej.: se rompió la red otra vez',
    save: 'Levantar acta',
    missing: {
      teams: 'las parejas',
      playedAt: 'la fecha',
      place: 'la pista',
      score: 'un resultado válido',
    },
    /** «Falta la pista.» / «Faltan las parejas, la pista y un resultado válido.» */
    missingList: (items: readonly string[]) => {
      const last = items.at(-1) ?? '';
      const list = items.length > 1 ? `${items.slice(0, -1).join(', ')} y ${last}` : last;
      return `${items.length > 1 ? 'Faltan' : 'Falta'} ${list}.`;
    },
    saving: 'Levantando acta…',
    saveError: 'No se pudo guardar el acta. Inténtalo otra vez.',
    ready: 'Todo en orden. Firma y sella.',
    saved: (n: number) => `Acta nº ${String(n)} levantada`,
    savedNote: 'Queda en el libro de actas. Que conste.',
    viewSaved: 'Ver el acta',
    another: 'Levantar otra',
    edit: {
      save: 'Guardar cambios',
      saving: 'Guardando cambios…',
      saved: (n: number) => `Acta nº ${String(n)} corregida`,
      savedNote: 'Enmienda registrada. El número no cambia.',
      notFound: 'Esa acta no está en el libro. Puede que ya se haya anulado.',
    },
  },
  matches: {
    edit: 'Corregir',
    remove: (n: number) => ({
      action: 'Anular acta',
      question: `¿Anular el acta nº ${String(n)}? No se puede deshacer.`,
      confirm: 'Sí, anular',
      cancel: 'Cancelar',
      working: 'Anulando…',
      error: 'No se pudo anular. Inténtalo otra vez.',
    }),
    adminLabel: (n: number) => `Acciones del acta nº ${String(n)}`,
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
