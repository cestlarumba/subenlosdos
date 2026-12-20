import {
  combineResources,
  useClauses,
  useDraws,
  useMatches,
  usePlaces,
  usePlayers,
  type Resource,
} from '@/data';
import type { FormData } from './MatchForm';

/** Everything the acta form needs, as one resource. */
export function useMatchFormData(): Resource<FormData> {
  const data = combineResources(usePlayers(), useMatches(), usePlaces(), useClauses(), useDraws());
  if (data.status !== 'ready') return data;
  const [players, matches, places, clauses, draws] = data.data;
  return { status: 'ready', data: { players, matches, places, clauses, draws } };
}
