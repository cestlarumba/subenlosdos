import { screen, within } from '@testing-library/react';
import { ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { formatPercent } from '@/copy/format';
import { createLocalRepositories } from '@/data/local/localRepositories';
import { renderRoute, stubRepositories } from '@/test/renderRoute';

describe('Clasificación', () => {
  it('shows the table from the seed data, matching the agreed mockup', async () => {
    renderRoute(ROUTES.standings, { repositories: createLocalRepositories() });
    const table = await screen.findByRole('table', { name: copy.standings.tableCaption });
    const rows = within(table)
      .getAllByRole('row')
      .slice(1)
      .map((row) =>
        within(row)
          .getAllByRole('cell')
          .concat(within(row).getAllByRole('rowheader'))
          .map((cell) => cell.textContent),
      );
    // [pos, %, G–P, sets, games, streak(visible+spoken), name]
    expect(rows.map((r) => [r[6], r[1], r[2], r[3], r[4]])).toEqual([
      ['Álvaro', formatPercent(4 / 6), '4–2', '8–6', '+11'],
      ['Ñete', formatPercent(0.5), '3–3', '8–6', '+3'],
      ['Miguel', formatPercent(0.5), '3–3', '7–7', '\u22127'],
      ['Maxi', formatPercent(2 / 6), '2–4', '5–9', '\u22127'],
    ]);
    expect(within(table).getByText('4 derrotas seguidas')).toBeInTheDocument();
    expect(within(table).getByText('1 derrota seguida')).toBeInTheDocument();
  });

  it('lists the six pairs and the four awards', async () => {
    renderRoute(ROUTES.standings, { repositories: createLocalRepositories() });
    const duos = await screen.findByRole('region', { name: copy.standings.duosTitle });
    expect(within(duos).getAllByRole('listitem')).toHaveLength(6);

    const awards = screen.getByRole('region', { name: copy.standings.awardsTitle });
    expect(
      within(awards)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Química de club', 'Rey del tercer set', 'Pareja maldita', 'Cañas pendientes']);
    expect(within(awards).getByText('Miguel & Álvaro')).toBeVisible();
    expect(
      within(awards).getByText('2 terceros sets, 2 victorias. Nervios de acero.'),
    ).toBeVisible();
  });

  it('shows the empty state with no matches', async () => {
    renderRoute(ROUTES.standings, { repositories: stubRepositories() });
    expect(await screen.findByText(copy.standings.empty)).toBeVisible();
  });
});
