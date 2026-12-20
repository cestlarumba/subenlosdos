import type { Dispatch } from 'react';
import { SCORE_ENTRY, SCORING, type MatchFormat } from '@/config/rules';
import { copy } from '@/copy/es';
import { isSuperTiebreakSet } from '@/domain/scoring';
import { Card } from '@/ui/Card';
import { Stepper } from '@/ui/Stepper';
import { isTiebreakSet, maxFor, type DraftAction, type SetDraft, type Side } from './draft';
import styles from './NewMatchPage.module.css';

interface ScoreCardProps {
  readonly teamNames: Readonly<Record<Side, string>>;
  readonly sets: readonly SetDraft[];
  readonly format: MatchFormat;
  readonly dispatch: Dispatch<DraftAction>;
}

const SIDES: readonly Side[] = ['A', 'B'];
const DECIDER_INDEX = SCORING.setsToWin * 2 - 2;

function TiebreakRow({
  set,
  index,
  dispatch,
}: {
  set: SetDraft;
  index: number;
  dispatch: Dispatch<DraftAction>;
}) {
  return (
    <fieldset className={styles.tiebreak}>
      <legend>{copy.matchEntry.tiebreakLabel(index)}</legend>
      {SIDES.map((side) => {
        const value = side === 'A' ? set.tiebreakA : set.tiebreakB;
        return (
          <input
            key={side}
            type="number"
            inputMode="numeric"
            min={0}
            max={SCORE_ENTRY.maxPoints}
            aria-label={copy.matchEntry.tiebreakPoints(copy.draw.pairs[side])}
            value={value ?? ''}
            onChange={(e) => {
              const raw = e.target.value;
              dispatch({
                type: 'tiebreak',
                set: index,
                side,
                value: raw === '' ? null : Number(raw),
              });
            }}
          />
        );
      })}
    </fieldset>
  );
}

/** Pareja A / B columns with a stepper per set (mockup «Levantar acta»). */
export function ScoreCard({ teamNames, sets, format, dispatch }: ScoreCardProps) {
  const hasDecider = sets.length > DECIDER_INDEX;
  return (
    <Card className={styles.score}>
      <div className={styles.scoreGrid}>
        <span />
        {SIDES.map((side) => (
          <div key={side} className={styles.teamHead}>
            <span className={side === 'A' ? styles.pairA : styles.pairB}>
              {copy.draw.pairs[side]}
            </span>
            <span className={styles.teamNames}>{teamNames[side]}</span>
          </div>
        ))}
      </div>

      {sets.map((set, index) => {
        const superTiebreak = isSuperTiebreakSet(index, format);
        return (
          <div key={index} className={styles.setBlock}>
            <div
              className={styles.scoreGrid}
              role="group"
              aria-label={copy.matchEntry.setLabel(index)}
            >
              <span className={styles.setLabel}>
                {superTiebreak
                  ? copy.matchEntry.superTiebreakLabel
                  : copy.matchEntry.setLabel(index)}
              </span>
              {SIDES.map((side) => (
                <div key={side} className={styles.stepperCell}>
                  <Stepper
                    value={side === 'A' ? set.a : set.b}
                    max={maxFor(index, format)}
                    decreaseLabel={copy.matchEntry.decrease(copy.draw.pairs[side])}
                    increaseLabel={copy.matchEntry.increase(copy.draw.pairs[side])}
                    onChange={(value) => {
                      dispatch({ type: 'games', set: index, side, value });
                    }}
                  />
                </div>
              ))}
            </div>
            {!superTiebreak && isTiebreakSet(set) && (
              <TiebreakRow set={set} index={index} dispatch={dispatch} />
            )}
          </div>
        );
      })}

      <button
        type="button"
        className={styles.thirdSet}
        onClick={() => {
          dispatch({ type: 'toggleThirdSet' });
        }}
      >
        {hasDecider ? copy.matchEntry.removeThirdSet : copy.matchEntry.addThirdSet}
      </button>
    </Card>
  );
}
