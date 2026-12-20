/** Maps computed awards to display text (copy) and tone. */
import { copy } from '@/copy/es';
import type { Award } from '@/domain/awards';
import { duoName } from './labels';

export interface AwardView {
  readonly id: Award['id'];
  readonly title: string;
  readonly who: string;
  readonly reason: string;
  readonly tone: 'honour' | 'shame';
}

export function toAwardView(award: Award): AwardView {
  const text = copy.awards[award.id];
  switch (award.id) {
    case 'best-duo':
      return {
        id: award.id,
        title: text.title,
        who: duoName(award.duo),
        reason: copy.awards['best-duo'].reason(award.duo.wins, award.duo.losses),
        tone: 'honour',
      };
    case 'decider-king':
      return {
        id: award.id,
        title: text.title,
        who: award.record.player.name,
        reason: copy.awards['decider-king'].reason(
          award.record.decidersWon,
          award.record.decidersPlayed,
        ),
        tone: 'honour',
      };
    case 'worst-duo':
      return {
        id: award.id,
        title: text.title,
        who: duoName(award.duo),
        reason: copy.awards['worst-duo'].reason(award.duo.wins, award.duo.losses),
        tone: 'shame',
      };
    case 'losing-streak':
      return {
        id: award.id,
        title: text.title,
        who: award.record.player.name,
        reason: copy.awards['losing-streak'].reason(award.length),
        tone: 'shame',
      };
  }
}
