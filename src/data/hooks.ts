import { useCallback } from 'react';
import type { Match, Player } from '@/domain/types';
import { useRepositories } from './useRepositories';
import { useResource, type Resource } from './useResource';

export function usePlayers(): Resource<readonly Player[]> {
  const { players } = useRepositories();
  return useResource(useCallback(() => players.list(), [players]));
}

export function useMatches(): Resource<readonly Match[]> {
  const { matches } = useRepositories();
  return useResource(useCallback(() => matches.list(), [matches]));
}
