/**
 * Runtime validation at the data boundary (docs/engineering.md): raw JSON / API rows become
 * typed domain objects here, or fail loudly with the path of the bad value.
 */
export { DataError } from './primitives';
export { parsePlayers } from './players';
export { parseClauses, parsePlaces } from './catalog';
export { parseDraws } from './draws';
export { parseMatches, type MatchRefs } from './matches';
export { parseClub, type Club, type RawClub } from './club';
export {
  parseEditedMatch,
  parseNewDraw,
  parseNewMatch,
  validationMeta,
  type SaveMeta,
} from './newRecords';
