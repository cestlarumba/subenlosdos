import { useMemo, type ReactNode } from 'react';
import { appConfig } from '@/config/app';
import { createRepositories } from './createRepositories';
import type { Repositories } from './repositories';
import { RepositoryContext } from './RepositoryContext';

interface RepositoryProviderProps {
  children: ReactNode;
  /** Inject repositories (tests); defaults to the configured data source. */
  repositories?: Repositories;
}

export function RepositoryProvider({ children, repositories }: RepositoryProviderProps) {
  const value = useMemo(
    () => repositories ?? createRepositories(appConfig.dataSource),
    [repositories],
  );
  return <RepositoryContext value={value}>{children}</RepositoryContext>;
}
