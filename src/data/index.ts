/** Public surface of the data layer. Features import from '@/data', never from adapters. */
export type { MatchRepository, PlayerRepository, Repositories } from './repositories';
export { combineResources, type Resource } from './useResource';
export { RepositoryProvider } from './RepositoryProvider';
export { useRepositories } from './useRepositories';
export { useMatches, usePlayers } from './hooks';
export { DataError } from './parse';
