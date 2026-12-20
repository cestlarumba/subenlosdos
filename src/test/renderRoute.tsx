/** Test helper: mount the real route tree in memory with injected auth and data. */
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { appRoutes } from '@/app/routes';
import { AuthProvider, type AuthService, type Session } from '@/auth';
import { RepositoryProvider, type Repositories } from '@/data';
import type { Clause, Draw, Match, Place, Player, UserId } from '@/domain/types';

export function stubAuth(initial: Session['role'] | null): AuthService {
  let session: Session | null = initial ? { userId: 'u-test' as UserId, role: initial } : null;
  return {
    getSession: () => Promise.resolve(session),
    signIn: () => Promise.resolve((session = { userId: 'u-test' as UserId, role: 'admin' })),
    signOut: () => Promise.resolve(void (session = null)),
  };
}

interface StubData {
  players?: readonly Player[];
  places?: readonly Place[];
  clauses?: readonly Clause[];
  draws?: readonly Draw[];
  matches?: readonly Match[];
}

/** Stub saves fail: tests that save use the in-memory JSON repositories instead. */
const noSaving = () => Promise.reject(new Error('stub repositories do not save'));

const lookup = <T extends { readonly id: string }>(items: readonly T[] = []) => ({
  list: () => Promise.resolve(items),
  get: (id: string) => Promise.resolve(items.find((i) => i.id === id) ?? null),
  create: noSaving,
  update: noSaving,
  remove: noSaving,
});

export function stubRepositories(data: StubData = {}): Repositories {
  return {
    players: { list: () => Promise.resolve(data.players ?? []) },
    places: { list: () => Promise.resolve(data.places ?? []) },
    clauses: { list: () => Promise.resolve(data.clauses ?? []) },
    draws: lookup(data.draws),
    matches: lookup(data.matches),
  };
}

export function renderRoute(
  path: string,
  { auth = stubAuth('admin'), repositories = stubRepositories() } = {},
) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  render(
    <RepositoryProvider repositories={repositories}>
      <AuthProvider service={auth}>
        <RouterProvider router={router} />
      </AuthProvider>
    </RepositoryProvider>,
  );
  return router;
}
