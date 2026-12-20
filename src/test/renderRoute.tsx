/** Test helper: mount the real route tree in memory with injected auth and data. */
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { appRoutes } from '@/app/routes';
import { AuthProvider, type AuthService, type Session } from '@/auth';
import { RepositoryProvider, type Repositories } from '@/data';
import type { Match, Player, UserId } from '@/domain/types';

export function stubAuth(initial: Session['role'] | null): AuthService {
  let session: Session | null = initial ? { userId: 'u-test' as UserId, role: initial } : null;
  return {
    getSession: () => Promise.resolve(session),
    signIn: () => Promise.resolve((session = { userId: 'u-test' as UserId, role: 'admin' })),
    signOut: () => Promise.resolve(void (session = null)),
  };
}

export function stubRepositories(
  data: { players?: readonly Player[]; matches?: readonly Match[] } = {},
): Repositories {
  const matches = data.matches ?? [];
  return {
    players: { list: () => Promise.resolve(data.players ?? []) },
    matches: {
      list: () => Promise.resolve(matches),
      get: (id) => Promise.resolve(matches.find((m) => m.id === id) ?? null),
    },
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
