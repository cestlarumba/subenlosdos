import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { editMatchHref, ROUTES } from '@/config/routes';
import type { MatchId } from '@/domain/types';
import { copy } from '@/copy/es';
import { createLocalRepositories } from '@/data/local/localRepositories';
import { renderRoute, stubAuth, stubRepositories } from '@/test/renderRoute';

const seed = () => ({ repositories: createLocalRepositories() });

describe('Actas', () => {
  it('lists the seed matches newest first with spoken results', async () => {
    renderRoute(ROUTES.matches, seed());
    const [newest, ...rest] = await screen.findAllByRole('article');
    if (!newest) throw new Error('no cards');
    expect(rest).toHaveLength(5);
    expect(within(newest).getByRole('heading', { name: 'ACTA Nº 6' })).toBeVisible();
    expect(
      within(newest).getByText('Ganan Miguel & Álvaro a Ñete & Maxi: 6–4, 3–6, 7–5.'),
    ).toBeInTheDocument();
    expect(screen.getByText('6 actas · desde el 29 de noviembre')).toBeVisible();
  });

  it('filters by player through the URL and summarises their record', async () => {
    const router = renderRoute(ROUTES.matches, seed());
    await userEvent.click(await screen.findByRole('button', { name: 'Maxi' }));

    expect(screen.getByRole('button', { name: 'Maxi' })).toHaveAttribute('aria-pressed', 'true');
    expect(router.state.location.search).toBe('?jugador=p-maxi');
    // Four members: everyone plays every match, so the filter changes the record, not the list.
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByText('6 actas de Maxi · 2 ganadas, 4 perdidas')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: copy.matches.all }));
    expect(screen.getAllByRole('article')).toHaveLength(6);
  });

  it('shows the add button to the admin only', async () => {
    renderRoute(ROUTES.matches, { ...seed(), auth: stubAuth('member') });
    await screen.findAllByRole('article');
    expect(screen.queryByRole('link', { name: copy.matches.add })).not.toBeInTheDocument();
  });

  it('shows the empty state', async () => {
    renderRoute(ROUTES.matches, { repositories: stubRepositories() });
    expect(await screen.findByText(copy.matches.empty)).toBeVisible();
  });
});

describe('Actas deep links', () => {
  it('scrolls to and focuses the acta named in the URL hash once loaded', async () => {
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    renderRoute(`${ROUTES.matches}#m-0003`, seed());
    const card = await screen.findByRole('article', { name: 'ACTA Nº 3' });
    expect(card).toHaveAttribute('id', 'm-0003');
    // The scroll runs in an effect after the cards render.
    await waitFor(() => {
      expect(scroll.mock.contexts).toContain(card);
      expect(card).toHaveFocus();
    });
  });

  it('still shows the list when the hash is malformed', async () => {
    renderRoute(`${ROUTES.matches}#%E0`, seed());
    expect(await screen.findByRole('article', { name: 'ACTA Nº 3' })).toBeVisible();
  });

  describe('admin controls', () => {
    it('links each acta to «Corregir acta»', async () => {
      renderRoute(ROUTES.matches, seed());
      const card = await screen.findByRole('article', { name: 'ACTA Nº 6' });
      expect(within(card).getByRole('link', { name: copy.matches.edit })).toHaveAttribute(
        'href',
        editMatchHref('m-0006'),
      );
    });

    it('annuls an acta after asking, and takes it off the list', async () => {
      const repositories = createLocalRepositories();
      renderRoute(ROUTES.matches, { repositories });
      const card = await screen.findByRole('article', { name: 'ACTA Nº 6' });
      const labels = copy.matches.remove(6);
      await userEvent.click(within(card).getByRole('button', { name: labels.action }));
      await userEvent.click(within(card).getByRole('button', { name: labels.confirm }));

      await waitFor(() => {
        expect(screen.queryByRole('article', { name: 'ACTA Nº 6' })).not.toBeInTheDocument();
      });
      expect(screen.getAllByRole('article')).toHaveLength(5);
      expect(await repositories.matches.get('m-0006' as MatchId)).toBeNull();
    });

    it('shows members no controls', async () => {
      renderRoute(ROUTES.matches, { ...seed(), auth: stubAuth('member') });
      const card = await screen.findByRole('article', { name: 'ACTA Nº 6' });
      expect(within(card).queryByRole('link', { name: copy.matches.edit })).toBeNull();
      expect(
        within(card).queryByRole('button', { name: copy.matches.remove(6).action }),
      ).toBeNull();
    });
  });
});
