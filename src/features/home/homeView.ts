/** Small pure helpers behind Inicio: who to greet, today's wink, pending-draw lines. */
import { copy } from '@/copy/es';
import type { Labels } from '@/domain/labels';
import type { ClauseId, Draw, Player, PlayerId, Team, UserId, DrawId } from '@/domain/types';

const MS_PER_DAY = 86_400_000;

/** Name of the signed-in member, or a neutral «socio». */
export function greetingName(userId: UserId | null, players: readonly Player[]): string {
  return (
    players.find((p) => p.userId !== null && p.userId === userId)?.name ?? copy.home.fallbackName
  );
}

/** Same wink all day, the next one tomorrow (local calendar day). */
export function winkFor(date: Date, winks: readonly string[] = copy.home.winks): string {
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY,
  );
  return winks[day % winks.length] ?? '';
}

export interface PendingDrawView {
  readonly id: DrawId;
  readonly number: number;
  readonly title: string;
  readonly pairs: string;
  readonly clause: string | null;
}

export function toPendingDrawView(
  draw: Draw,
  players: Labels<PlayerId>,
  clauses: Labels<ClauseId>,
): PendingDrawView {
  const pair = ([a, b]: Team) =>
    copy.teams.pair(
      players.get(a) ?? copy.teams.unknownPlayer,
      players.get(b) ?? copy.teams.unknownPlayer,
    );
  const clauseId = draw.extras?.clauseId;
  return {
    id: draw.id,
    number: draw.number,
    title: copy.home.pendingTitle(draw.number),
    pairs: copy.home.versus(pair(draw.teamA), pair(draw.teamB)),
    clause: clauseId ? (clauses.get(clauseId) ?? null) : null,
  };
}
