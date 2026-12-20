import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { newMatchFromDraw, ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { createLocalRepositories } from '@/data/local/localRepositories';
import { player } from '@/test/fixtures';
import { renderRoute, stubAuth, stubRepositories } from '@/test/renderRoute';

const seed = (role: 'admin' | 'member' = 'admin') => ({
  repositories: createLocalRepositories(),
  auth: stubAuth(role),
});

const decree = () => screen.findByRole('article', { name: /DECRETO Nº/ });

async function pairs(): Promise<[HTMLElement, HTMLElement]> {
  const [a, b] = within(await decree()).getAllByRole('list');
  if (!a || !b) throw new Error('decree without two pairs');
  return [a, b];
}

const lines = (pair: HTMLElement) =>
  within(pair)
    .getAllByRole('listitem')
    .map((li) => li.textContent);

/** Times the seed's least-played split (Miguel & Maxi vs Ñete & Álvaro) was played. */
const LEAST_PLAYED_TIMES = 1;

/** Rolls of 0 everywhere: the first candidate split, no swaps. */
function fixRandom(value = 0) {
  vi.spyOn(Math, 'random').mockReturnValue(value);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('El Sorteo', () => {
  it('decrees the next number with pairs, sides and extras', async () => {
    fixRandom();
    renderRoute(ROUTES.draw, seed());
    const card = await decree();

    // Seed has three accepted draws.
    expect(within(card).getByRole('heading', { name: 'DECRETO Nº 4' })).toBeVisible();
    const [pairA, pairB] = await pairs();
    // «Menos repetidas» takes the seed's least-played split: Miguel & Maxi vs Ñete & Álvaro.
    expect(lines(pairA)).toEqual(['Miguelderecha', 'Maxirevés']);
    expect(lines(pairB)).toEqual(['Ñetederecha', 'Álvarorevés']);
    expect(within(card).getByText(copy.draw.server).nextSibling).toHaveTextContent('Miguel');
    expect(within(card).getByText(copy.draw.sidePick).nextSibling).toHaveTextContent('Pareja B');
    expect(within(card).getByText('Punto de oro')).toBeVisible();
    expect(screen.getByText(copy.draw.times(LEAST_PLAYED_TIMES))).toBeVisible();
  });

  it('drops sides and extras when they are switched off', async () => {
    renderRoute(ROUTES.draw, seed());
    await decree();
    await userEvent.click(screen.getByRole('checkbox', { name: copy.draw.extras }));

    const card = await decree();
    expect(within(card).queryByText(copy.draw.server)).not.toBeInTheDocument();
    expect(within(card).queryByText(copy.draw.drive)).not.toBeInTheDocument();
  });

  it('re-rolls on «Volver a sortear»', async () => {
    fixRandom(0);
    renderRoute(ROUTES.draw, seed());
    await decree();
    fixRandom(0.99);
    await userEvent.click(screen.getByRole('button', { name: copy.draw.reroll }));

    // 0.99: last split (Miguel & Maxi vs Ñete & Álvaro), pairs and members swapped.
    const [pairA] = await pairs();
    expect(lines(pairA)).toEqual(['Ñetederecha', 'Álvarorevés']);
  });

  it('lets the admin pick the pairs «A dedo» and keeps them on re-roll', async () => {
    renderRoute(ROUTES.draw, seed());
    await decree();
    await userEvent.click(screen.getByRole('button', { name: copy.draw.modes.manual }));
    expect(screen.getByText(copy.draw.manualPrompt)).toBeVisible();
    expect(screen.getByRole('button', { name: copy.draw.reroll })).toBeDisabled();

    const slot = (pair: 'A' | 'B', side: 'drive' | 'backhand') =>
      screen.getByRole('combobox', {
        name: copy.lineup.slotLabel(copy.draw.pairs[pair], copy.lineup.sides[side]),
      });
    await userEvent.selectOptions(slot('A', 'drive'), 'Maxi');
    await userEvent.selectOptions(slot('A', 'backhand'), 'Miguel');
    await userEvent.selectOptions(slot('B', 'drive'), 'Ñete');
    expect(screen.getByText(copy.draw.manualIncomplete)).toBeVisible();
    await userEvent.selectOptions(slot('B', 'backhand'), 'Álvaro');
    await userEvent.click(screen.getByRole('button', { name: copy.draw.reroll }));

    // The admin's sides are kept on every re-roll.
    const [pairA, pairB] = await pairs();
    expect(lines(pairA)).toEqual(['Maxiderecha', 'Miguelrevés']);
    expect(lines(pairB)).toEqual(['Ñetederecha', 'Álvarorevés']);

    // A mis-pick is fixed by picking again: the two players swap.
    await userEvent.selectOptions(slot('A', 'drive'), 'Ñete');
    expect(slot('B', 'drive')).toHaveDisplayValue('Maxi');
  });

  it('accepts the decree on screen: saved with the next number, then offers its acta', async () => {
    fixRandom();
    const { repositories } = seed();
    renderRoute(ROUTES.draw, { repositories, auth: stubAuth('admin') });
    await decree();
    await userEvent.click(screen.getByRole('button', { name: copy.draw.accept }));

    expect(await screen.findByRole('heading', { name: copy.draw.accepted(4) })).toBeVisible();
    const saved = (await repositories.draws.list()).at(-1);
    expect(saved).toMatchObject({ number: 4, mode: 'leastPlayed' });
    expect(screen.getByRole('link', { name: copy.home.recordDraw })).toHaveAttribute(
      'href',
      newMatchFromDraw(saved?.id ?? ''),
    );
  });

  it('retrying the same decree after an error never saves it twice', async () => {
    fixRandom();
    const local = createLocalRepositories();
    let replies = 0;
    // The first save goes through but its reply is "lost"; the retry must find it.
    const repositories = {
      ...local,
      draws: {
        ...local.draws,
        create: async (...args: Parameters<typeof local.draws.create>) => {
          const saved = await local.draws.create(...args);
          replies += 1;
          if (replies === 1) throw new Error('connection lost');
          return saved;
        },
      },
    };
    renderRoute(ROUTES.draw, { repositories, auth: stubAuth('admin') });
    await decree();
    await userEvent.click(screen.getByRole('button', { name: copy.draw.accept }));
    expect(await screen.findByRole('alert')).toHaveTextContent(copy.draw.acceptError);
    // Same decree, same key: the retry returns the draw saved the first time.
    await userEvent.click(screen.getByRole('button', { name: copy.draw.accept }));

    expect(await screen.findByRole('heading', { name: copy.draw.accepted(4) })).toBeVisible();
    expect(replies).toBe(2);
    expect((await local.draws.list()).map((d) => d.number)).toEqual([1, 2, 3, 4]);
  });

  it('says so when accepting fails, and keeps the decree', async () => {
    const players = ['Miguel', 'Ñete', 'Álvaro', 'Maxi'].map((n, i) => player(`p-${String(i)}`, n));
    renderRoute(ROUTES.draw, {
      repositories: stubRepositories({ players }),
      auth: stubAuth('admin'),
    });
    await decree();
    await userEvent.click(screen.getByRole('button', { name: copy.draw.accept }));
    expect(await screen.findByRole('alert')).toHaveTextContent(copy.draw.acceptError);
    expect(await decree()).toBeVisible();
  });

  it('hides «A dedo» and «Aceptar sorteo» from members', async () => {
    renderRoute(ROUTES.draw, seed('member'));
    await decree();
    expect(screen.queryByRole('button', { name: copy.draw.modes.manual })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: copy.draw.accept })).not.toBeInTheDocument();
  });

  it('explains when the club does not have exactly four members', async () => {
    const players = [player('a'), player('b'), player('c')];
    renderRoute(ROUTES.draw, { repositories: stubRepositories({ players }) });
    expect(await screen.findByText(copy.draw.needPlayers(4, 3))).toBeVisible();
  });
});
