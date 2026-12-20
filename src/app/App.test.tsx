import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { copy } from '@/copy/es';
import { RepositoryProvider, type Repositories } from '@/data';
import type { Match } from '@/domain/types';
import { App } from './App';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [false, vi.fn()],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: vi.fn(),
  }),
}));

function withMatches(matches: readonly Match[]) {
  const repositories: Repositories = {
    players: { list: () => Promise.resolve([]) },
    matches: { list: () => Promise.resolve(matches), get: () => Promise.resolve(null) },
  };
  return ({ children }: { children: ReactNode }) => (
    <RepositoryProvider repositories={repositories}>{children}</RepositoryProvider>
  );
}

describe('App', () => {
  it('renders the club name and the empty-state copy when there are no matches', async () => {
    render(<App />, { wrapper: withMatches([]) });
    expect(screen.getByRole('heading', { level: 1, name: copy.placeholder.title })).toBeVisible();
    expect(await screen.findByText(copy.placeholder.body)).toBeVisible();
  });

  it('shows the build stamp', () => {
    render(<App />, { wrapper: withMatches([]) });
    expect(screen.getByText(/^Versión /)).toBeInTheDocument();
  });
});
