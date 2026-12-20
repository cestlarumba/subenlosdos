import type { ReactNode } from 'react';
import { AuthProvider } from '@/auth';
import { RepositoryProvider } from '@/data';

/** All app-wide providers in one place. Each accepts injected services for tests. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <RepositoryProvider>
      <AuthProvider>{children}</AuthProvider>
    </RepositoryProvider>
  );
}
