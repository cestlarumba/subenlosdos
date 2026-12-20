import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { matchHref, QUERY, ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { createLocalRepositories } from '@/data/local/localRepositories';
import { renderRoute } from '@/test/renderRoute';

const seed = () => ({ repositories: createLocalRepositories() });
const status = () => screen.getByRole('status', { name: copy.matchEntry.resultLabel });

async function score(set: number, side: 'A' | 'B', times: number) {
  const group = screen.getByRole('group', { name: copy.matchEntry.setLabel(set) });
  const plus = within(group).getByRole('button', {
    name: copy.matchEntry.increase(copy.draw.pairs[side]),
  });
  for (let i = 0; i < times; i += 1) await userEvent.click(plus);
}

describe('Levantar acta', () => {
  it('numbers the next acta and starts undecided, with save disabled', async () => {
    renderRoute(ROUTES.newMatch, seed());
    expect(await screen.findByText(/^Acta nº 7 · /)).toBeVisible();
    expect(status()).toHaveTextContent(copy.matchEntry.verdict.pending);
    const save = screen.getByRole('button', { name: copy.matchEntry.save });
    expect(save).toBeDisabled();
    expect(save).toHaveAccessibleDescription('Faltan las parejas, la pista y un resultado válido.');
  });

  it('gives a live verdict as sets are entered', async () => {
    renderRoute(ROUTES.newMatch, seed());
    await screen.findByText(/^Acta nº 7/);
    const slot = (pair: 'A' | 'B', n: number) =>
      screen.getByRole('combobox', {
        name: copy.lineup.slotLabel(copy.draw.pairs[pair], copy.lineup.player(n)),
      });
    await userEvent.selectOptions(slot('A', 1), 'Miguel');
    await userEvent.selectOptions(slot('A', 2), 'Maxi');
    await userEvent.selectOptions(slot('B', 1), 'Ñete');
    await userEvent.selectOptions(slot('B', 2), 'Álvaro');

    await score(0, 'A', 6);
    await score(0, 'B', 4);
    await score(1, 'A', 3);
    await score(1, 'B', 6);
    expect(status()).toHaveTextContent(copy.matchEntry.verdict.needsThirdSet);

    await userEvent.click(screen.getByRole('button', { name: copy.matchEntry.addThirdSet }));
    await score(2, 'A', 7);
    await score(2, 'B', 5);
    expect(status()).toHaveTextContent('Ganan Miguel & Maxi 2–1');
  });

  it('asks for tie-break points only on a 7–6 set', async () => {
    renderRoute(ROUTES.newMatch, seed());
    await screen.findByText(/^Acta nº 7/);
    await score(0, 'A', 7);
    expect(screen.queryByRole('group', { name: copy.matchEntry.tiebreakLabel(0) })).toBeNull();
    await score(0, 'B', 6);
    expect(screen.getByRole('group', { name: copy.matchEntry.tiebreakLabel(0) })).toBeVisible();
  });

  it('prefills and locks the pairs and clause from a pending draw in the URL', async () => {
    renderRoute(`${ROUTES.newMatch}?${QUERY.draw}=d-0003`, seed());
    const origin = await screen.findByRole('group', { name: copy.matchEntry.originLabel });
    expect(
      within(origin).getByRole('button', { name: copy.matchEntry.fromDraw(3) }),
    ).toHaveAttribute('aria-pressed', 'true');
    // Right-side player first, as decreed.
    expect(screen.getByText('Ñete & Miguel')).toBeVisible();
    expect(screen.getByText('Álvaro & Maxi')).toBeVisible();
    const firstSlot = screen.getByRole('combobox', {
      name: copy.lineup.slotLabel(copy.draw.pairs.A, copy.lineup.player(1)),
    });
    expect(firstSlot).toHaveDisplayValue('Ñete');
    expect(firstSlot).toBeDisabled();
    expect(screen.getByRole('combobox', { name: copy.matchEntry.clause })).toHaveDisplayValue(
      'El que pierde paga',
    );
  });

  it('offers only active places, and the place clears from the missing list', async () => {
    renderRoute(ROUTES.newMatch, seed());
    const place = await screen.findByRole('combobox', { name: copy.matchEntry.place });
    await userEvent.selectOptions(place, 'Club Norte');
    expect(screen.getByRole('button', { name: copy.matchEntry.save })).toHaveAccessibleDescription(
      'Faltan las parejas y un resultado válido.',
    );
  });

  it('saves the acta from a pending draw and seals it', async () => {
    const repositories = createLocalRepositories();
    renderRoute(`${ROUTES.newMatch}?${QUERY.draw}=d-0003`, { repositories });
    const place = await screen.findByRole('combobox', { name: copy.matchEntry.place });
    await userEvent.selectOptions(place, 'Club Norte');
    await score(0, 'A', 6);
    await score(0, 'B', 2);
    await score(1, 'A', 6);
    await score(1, 'B', 3);
    await userEvent.type(
      screen.getByRole('textbox', { name: copy.matchEntry.note }),
      ' Sin historia ',
    );
    await userEvent.click(screen.getByRole('button', { name: copy.matchEntry.save }));

    expect(await screen.findByRole('heading', { name: copy.matchEntry.saved(7) })).toBeVisible();
    const saved = (await repositories.matches.list()).at(-1);
    expect(saved).toMatchObject({
      number: 7,
      drawId: 'd-0003',
      placeId: 'pl-club-norte',
      clauseId: 'c-loser-pays',
      note: 'Sin historia',
      sets: [
        { gamesA: 6, gamesB: 2, tiebreak: null },
        { gamesA: 6, gamesB: 3, tiebreak: null },
      ],
    });
    expect(screen.getByRole('link', { name: copy.matchEntry.viewSaved })).toHaveAttribute(
      'href',
      matchHref(saved?.id ?? ''),
    );
  });

  it('says so when saving fails, keeping what was entered', async () => {
    const repositories = createLocalRepositories();
    const failing = {
      ...repositories,
      matches: { ...repositories.matches, create: () => Promise.reject(new Error('offline')) },
    };
    renderRoute(`${ROUTES.newMatch}?${QUERY.draw}=d-0003`, { repositories: failing });
    await userEvent.selectOptions(
      await screen.findByRole('combobox', { name: copy.matchEntry.place }),
      'Club Norte',
    );
    await score(0, 'A', 6);
    await score(1, 'A', 6);
    await userEvent.click(screen.getByRole('button', { name: copy.matchEntry.save }));
    expect(await screen.findByRole('alert')).toHaveTextContent(copy.matchEntry.saveError);
    expect(screen.getByRole('status', { name: copy.matchEntry.resultLabel })).toHaveTextContent(
      'Ganan',
    );

    // Editing clears the stale error and the form says again what's missing.
    // (It also takes a new save key: see the next test.)
    await score(0, 'B', 6);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: copy.matchEntry.save })).toHaveAccessibleDescription(
      copy.matchEntry.missingList([copy.matchEntry.missing.score]),
    );
  });

  it('an edit after a failed save is saved as itself (new key), not swallowed by a retry', async () => {
    const repositories = createLocalRepositories();
    const keys: string[] = [];
    const flaky = {
      ...repositories,
      matches: {
        ...repositories.matches,
        create: (...args: Parameters<typeof repositories.matches.create>) => {
          keys.push(args[1]);
          return keys.length === 1
            ? Promise.reject(new Error('offline'))
            : repositories.matches.create(...args);
        },
      },
    };
    renderRoute(`${ROUTES.newMatch}?${QUERY.draw}=d-0003`, { repositories: flaky });
    await userEvent.selectOptions(
      await screen.findByRole('combobox', { name: copy.matchEntry.place }),
      'Club Norte',
    );
    await score(0, 'A', 6);
    await score(1, 'A', 6);
    await userEvent.click(screen.getByRole('button', { name: copy.matchEntry.save }));
    await screen.findByRole('alert');
    await score(1, 'B', 2);
    await userEvent.click(screen.getByRole('button', { name: copy.matchEntry.save }));

    expect(await screen.findByRole('heading', { name: copy.matchEntry.saved(7) })).toBeVisible();
    expect(keys).toHaveLength(2);
    expect(keys[0]).not.toBe(keys[1]);
    expect((await repositories.matches.list()).at(-1)?.sets[1]).toMatchObject({ gamesB: 2 });
  });
});
