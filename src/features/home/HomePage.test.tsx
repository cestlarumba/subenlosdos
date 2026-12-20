import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QUERY, ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { createLocalRepositories } from '@/data/local/localRepositories';
import type { DrawId, UserId } from '@/domain/types';
import { player } from '@/test/fixtures';
import { renderRoute, stubAuth, stubRepositories } from '@/test/renderRoute';

const seed = (role: 'admin' | 'member' = 'admin') => ({
  repositories: createLocalRepositories(),
  auth: stubAuth(role),
});

describe('Inicio', () => {
  it('summarises the book and offers the draw', async () => {
    renderRoute(ROUTES.home, seed());
    expect(
      await screen.findByText('Seis actas levantadas. Nadie ha dimitido todavía.'),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: copy.home.draw })).toHaveAttribute('href', ROUTES.draw);
  });

  it('shows the pending draw from the seed', async () => {
    renderRoute(ROUTES.home, seed());
    const card = await screen.findByRole('region', { name: copy.home.pendingTitle(3) });
    expect(within(card).getByText('Miguel & Ñete contra Álvaro & Maxi')).toBeVisible();
    expect(within(card).getByText('El que pierde paga')).toBeVisible();
  });

  it('shows the latest acta, linked to its place in the book', async () => {
    renderRoute(ROUTES.home, seed());
    const latest = await screen.findByRole('region', { name: copy.home.latest });
    expect(within(latest).getByRole('heading', { name: 'ACTA Nº 6' })).toBeVisible();
    expect(within(latest).getByRole('link', { name: copy.home.seeMatch })).toHaveAttribute(
      'href',
      `${ROUTES.matches}#m-0006`,
    );
  });

  it('shows the top of the table, leader first', async () => {
    renderRoute(ROUTES.home, seed());
    const table = await screen.findByRole('region', { name: copy.home.table });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(4);
    const [leader] = rows;
    if (!leader) throw new Error('no rows');
    expect(within(leader).getByRole('rowheader')).toHaveTextContent('Álvaro');
  });

  it('offers «Levantar acta» to the admin, also for the pending draw', async () => {
    renderRoute(ROUTES.home, seed());
    expect(await screen.findByRole('link', { name: /Presidente/ })).toHaveAttribute(
      'href',
      ROUTES.newMatch,
    );
    expect(screen.getByRole('link', { name: copy.home.recordDraw })).toHaveAttribute(
      'href',
      `${ROUTES.newMatch}?${QUERY.draw}=d-0003`,
    );
  });

  it('hides «Levantar acta» from members', async () => {
    renderRoute(ROUTES.home, seed('member'));
    await screen.findByRole('region', { name: copy.home.latest });
    expect(screen.queryByRole('link', { name: /Levantar acta/ })).not.toBeInTheDocument();
  });

  it('greets the signed-in member by name', async () => {
    const players = [{ ...player('p', 'Ñete'), userId: 'u-test' as UserId }];
    renderRoute(ROUTES.home, { repositories: stubRepositories({ players }) });
    expect(await screen.findByRole('heading', { level: 1, name: 'Buenas, Ñete.' })).toBeVisible();
  });

  it('lets the admin annul a pending draw after asking', async () => {
    const repositories = createLocalRepositories();
    renderRoute(ROUTES.home, { repositories, auth: stubAuth('admin') });
    const card = await screen.findByRole('region', { name: copy.home.pendingTitle(3) });
    const labels = copy.home.removeDraw(3);
    await userEvent.click(within(card).getByRole('button', { name: labels.action }));
    await userEvent.click(within(card).getByRole('button', { name: labels.confirm }));

    await waitFor(() => {
      expect(screen.queryByRole('region', { name: copy.home.pendingTitle(3) })).toBeNull();
    });
    expect(await repositories.draws.get('d-0003' as DrawId)).toBeNull();
  });

  it('does not offer members to annul a draw', async () => {
    renderRoute(ROUTES.home, seed('member'));
    const card = await screen.findByRole('region', { name: copy.home.pendingTitle(3) });
    expect(within(card).queryByRole('button', { name: copy.home.removeDraw(3).action })).toBeNull();
  });
});
