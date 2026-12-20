/**
 * Every user-facing string. Spanish only (brief.md). Components never hard-code copy.
 * Templates are functions so wording stays here, not in components.
 */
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
  pwa: {
    updateAvailable: 'Hay una versión nueva del club.',
    updateAction: 'Actualizar',
    dismiss: 'Ahora no',
  },
  build: {
    label: (stamp: string) => `Versión ${stamp}`,
  },
} as const;
