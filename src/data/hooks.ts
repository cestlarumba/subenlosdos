import { useCallback } from 'react';
import type { Clause, Draw, Match, Place, Player } from '@/domain/types';
import type { ListRepository, Repositories } from './repositories';
import { useRepositories } from './useRepositories';
import { useResource, type Resource } from './useResource';

function useList<T>(
  pick: (repositories: Repositories) => ListRepository<T>,
): Resource<readonly T[]> {
  const repository = pick(useRepositories());
  return useResource(useCallback(() => repository.list(), [repository]));
}

export const usePlayers = (): Resource<readonly Player[]> => useList((r) => r.players);
export const usePlaces = (): Resource<readonly Place[]> => useList((r) => r.places);
export const useClauses = (): Resource<readonly Clause[]> => useList((r) => r.clauses);
export const useDraws = (): Resource<readonly Draw[]> => useList((r) => r.draws);
export const useMatches = (): Resource<readonly Match[]> => useList((r) => r.matches);
