import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { renderRoute, stubAuth } from '@/test/renderRoute';

/** Inicio's heading; the stub session isn't linked to a player. */
const homeGreeting = copy.home.greeting(copy.home.fallbackName);

describe('app routes', () => {
  it('sends signed-out visitors to the login screen and back where they were going', async () => {
    const router = renderRoute(ROUTES.standings, { auth: stubAuth(null) });

    const signIn = await screen.findByRole('button', { name: copy.login.signIn });
    expect(router.state.location.pathname).toBe(ROUTES.login);

    await userEvent.click(signIn);
    expect(
      await screen.findByRole('heading', { level: 1, name: copy.pages.standings.title }),
    ).toBeVisible();
    expect(router.state.location.pathname).toBe(ROUTES.standings);
  });

  it('keeps the query string and hash through the login redirect', async () => {
    const router = renderRoute(`${ROUTES.matches}?jugador=p-maxi#m-0006`, { auth: stubAuth(null) });
    await userEvent.click(await screen.findByRole('button', { name: copy.login.signIn }));
    await screen.findByRole('heading', { level: 1, name: copy.pages.matches.title });
    const { pathname, search, hash } = router.state.location;
    expect(pathname + search + hash).toBe(`${ROUTES.matches}?jugador=p-maxi#m-0006`);
  });

  it('marks the current tab and switches tabs', async () => {
    renderRoute(ROUTES.home);
    const nav = await screen.findByRole('navigation', { name: copy.nav.label });
    expect(nav).toBeVisible();
    expect(screen.getByRole('link', { name: copy.nav.home })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await userEvent.click(screen.getByRole('link', { name: copy.nav.matches }));
    expect(
      await screen.findByRole('heading', { level: 1, name: copy.pages.matches.title }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: copy.nav.matches })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('lets the admin open Levantar acta, with an in-app way back and no tab bar', async () => {
    renderRoute(ROUTES.newMatch, { auth: stubAuth('admin') });
    expect(
      await screen.findByRole('heading', { level: 1, name: copy.pages.newMatch.title }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: copy.nav.back })).toHaveAttribute('href', ROUTES.home);
    expect(screen.queryByRole('navigation', { name: copy.nav.label })).not.toBeInTheDocument();
  });

  it('sends members away from admin-only screens', async () => {
    const router = renderRoute(ROUTES.newMatch, { auth: stubAuth('member') });
    expect(await screen.findByRole('heading', { level: 1, name: homeGreeting })).toBeVisible();
    expect(router.state.location.pathname).toBe(ROUTES.home);
  });

  it('redirects unknown URLs home', async () => {
    const router = renderRoute('/no-existe');
    await screen.findByRole('heading', { level: 1, name: homeGreeting });
    expect(router.state.location.pathname).toBe(ROUTES.home);
  });

  it('shows the empty-book line on Inicio when there are no matches', async () => {
    renderRoute(ROUTES.home);
    expect(await screen.findByText(copy.home.empty)).toBeVisible();
  });
});
