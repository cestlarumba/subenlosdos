/** Public surface of the data layer. Features import from '@/data', never from adapters. */
export type {
  ClauseRepository,
  DrawRepository,
  ListRepository,
  LookupRepository,
  MatchRepository,
  NewDraw,
  NewMatch,
  PlaceRepository,
  PlayerRepository,
  Repositories,
  Saved,
} from './repositories';
export { combineResources, type Resource } from './useResource';
export { RepositoryProvider } from './RepositoryProvider';
export { useRepositories } from './useRepositories';
export { useClauses, useDraws, useMatches, usePlaces, usePlayers } from './hooks';
export { DataError } from './parse';
export { newSaveKey } from './saveKey';
