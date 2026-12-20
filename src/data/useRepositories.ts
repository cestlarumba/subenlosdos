import { useContext } from 'react';
import type { Repositories } from './repositories';
import { RepositoryContext } from './RepositoryContext';

export function useRepositories(): Repositories {
  const repositories = useContext(RepositoryContext);
  if (!repositories) throw new Error('useRepositories must be used inside <RepositoryProvider>');
  return repositories;
}
