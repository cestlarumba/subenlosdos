import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { editMatchHref, matchHref } from '@/config/routes';
import { copy } from '@/copy/es';
import { createLocalRepositories, defaultSeed } from '@/data/local/localRepositories';
import type { MatchId } from '@/domain/types';
import { renderRoute, stubAuth } from '@/test/renderRoute';

/** The seed's places, parsed (typed), to derive a variant from. */
const repositoriesPlaces = () => createLocalRepositories().places.list();

describe('Corregir acta', () => {
  it('opens the acta prefilled and saves the correction over it', async () => {
    const repositories = createLocalRepositories();
    renderRoute(editMatchHref('m-0006'), { repositories, auth: stubAuth('admin') });

    expect(
      await screen.findByRole('heading', { level: 1, name: copy.pages.editMatch.title }),
    ).toBeVisible();
    // m-0006 settled draw 2: its pairs stay locked; the score is there already.
    expect(screen.getByRole('status', { name: copy.matchEntry.resultLabel })).toHaveTextContent(
      'Ganan Miguel & Álvaro',
    );
    expect(screen.queryByRole('group', { name: copy.matchEntry.originLabel })).toBeNull();

    const note = screen.getByRole('textbox', { name: copy.matchEntry.note });
    await userEvent.clear(note);
    await userEvent.type(note, 'Corregida');
    await userEvent.click(screen.getByRole('button', { name: copy.matchEntry.edit.save }));

    expect(
      await screen.findByRole('heading', { name: copy.matchEntry.edit.saved(6) }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: copy.matchEntry.viewSaved })).toHaveAttribute(
      'href',
      matchHref('m-0006'),
    );
    const saved = await repositories.matches.get('m-0006' as MatchId);
    expect(saved).toMatchObject({ number: 6, note: 'Corregida', drawId: 'd-0002' });
    expect(await repositories.matches.list()).toHaveLength(6);
  });

  it('says so when the acta is not in the book', async () => {
    renderRoute(editMatchHref('m-nope'), {
      repositories: createLocalRepositories(),
      auth: stubAuth('admin'),
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(copy.matchEntry.edit.notFound);
  });

  it('is for the admin only', async () => {
    const router = renderRoute(editMatchHref('m-0006'), {
      repositories: createLocalRepositories(),
      auth: stubAuth('member'),
    });
    await screen.findByRole('heading', { level: 1 });
    expect(router.state.location.pathname).not.toBe(editMatchHref('m-0006'));
  });

  it("keeps the acta's place on offer even if it has been retired since", async () => {
    const repositories = createLocalRepositories({
      ...defaultSeed,
      places: (await repositoriesPlaces()).map((p) =>
        p.id === 'pl-polideportivo' ? { ...p, active: false } : p,
      ),
    });
    renderRoute(editMatchHref('m-0006'), { repositories, auth: stubAuth('admin') });
    const place = await screen.findByRole('combobox', { name: copy.matchEntry.place });
    expect(place).toHaveDisplayValue('El Polideportivo');
  });
});
