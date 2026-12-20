/**
 * Turns a rolled decree into what the DecreeCard shows: names, sides, the extras rows and the
 * line about how often this split has been played. Labels from copy and data only.
 */
import { copy } from '@/copy/es';
import { formatDecreeDate } from '@/copy/format';
import { sidePicker, timesPlayed, type Decree } from '@/domain/draw';
import type { Labels } from '@/domain/labels';
import type { ClauseId, Match, PlayerId, Team } from '@/domain/types';

export interface PlayerLine {
  readonly name: string;
  /** «derecha» / «revés», or null when extras are off. */
  readonly side: string | null;
}

export interface PairView {
  readonly label: string;
  readonly players: readonly [PlayerLine, PlayerLine];
}

export interface DecreeView {
  readonly title: string;
  readonly date: string;
  readonly pairs: readonly [PairView, PairView];
  readonly extras: {
    readonly server: string;
    readonly sidePick: string;
    readonly clause: string;
  } | null;
  readonly timesPlayed: string;
  readonly modeNote: string;
}

export interface DecreeContext {
  readonly number: number;
  readonly date: Date;
  readonly matches: readonly Match[];
  readonly players: Labels<PlayerId>;
  readonly clauses: Labels<ClauseId>;
}

function pairView(
  label: string,
  team: Team,
  drive: PlayerId | null,
  players: Labels<PlayerId>,
): PairView {
  const name = (id: PlayerId) => players.get(id) ?? copy.teams.unknownPlayer;
  const [first, second] = drive && team[1] === drive ? [team[1], team[0]] : team;
  return {
    label,
    players: [
      { name: name(first), side: drive ? copy.draw.drive : null },
      { name: name(second), side: drive ? copy.draw.backhand : null },
    ],
  };
}

export function toDecreeView(decree: Decree, context: DecreeContext): DecreeView {
  const { extras } = decree;
  const name = (id: PlayerId) => context.players.get(id) ?? copy.teams.unknownPlayer;
  return {
    title: copy.draw.decreeNumber(context.number),
    date: formatDecreeDate(context.date),
    pairs: [
      pairView(copy.draw.pairs.A, decree.teamA, extras?.driveA ?? null, context.players),
      pairView(copy.draw.pairs.B, decree.teamB, extras?.driveB ?? null, context.players),
    ],
    extras: extras && {
      server: name(extras.server),
      sidePick: copy.draw.pairs[sidePicker(extras, decree)],
      clause: (extras.clauseId && context.clauses.get(extras.clauseId)) ?? copy.draw.noClause,
    },
    timesPlayed: copy.draw.times(timesPlayed(decree, context.matches)),
    modeNote: copy.draw.modeNotes[decree.mode],
  };
}
