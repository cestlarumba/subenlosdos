import { render, screen } from '@testing-library/react';
import { stubRepositories } from '@/test/renderRoute';
import type { Repositories } from './repositories';
import { RepositoryProvider } from './RepositoryProvider';
import { useMatches } from './hooks';

function MatchCount() {
  const matches = useMatches();
  if (matches.status === 'loading') return <p>loading</p>;
  if (matches.status === 'error') return <p>error: {matches.error.message}</p>;
  return <p>{matches.data.length} matches</p>;
}

function repos(list: Repositories['matches']['list']): Repositories {
  return { ...stubRepositories(), matches: { list, get: () => Promise.resolve(null) } };
}

describe('useMatches', () => {
  it('goes from loading to ready with data from the injected repository', async () => {
    render(
      <RepositoryProvider repositories={repos(() => Promise.resolve([]))}>
        <MatchCount />
      </RepositoryProvider>,
    );
    expect(screen.getByText('loading')).toBeInTheDocument();
    expect(await screen.findByText('0 matches')).toBeInTheDocument();
  });

  it('surfaces repository errors', async () => {
    render(
      <RepositoryProvider repositories={repos(() => Promise.reject(new Error('boom')))}>
        <MatchCount />
      </RepositoryProvider>,
    );
    expect(await screen.findByText('error: boom')).toBeInTheDocument();
  });
});
