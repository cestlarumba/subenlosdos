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
  pwa: {
    updateAvailable: 'Hay una versión nueva del club.',
    updateAction: 'Actualizar',
    dismiss: 'Ahora no',
  },
  build: {
    label: (stamp: string) => `Versión ${stamp}`,
  },
} as const;
