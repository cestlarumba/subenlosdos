import { useId, useState } from 'react';
import { Button } from '../Button';
import styles from './ConfirmButton.module.css';

export interface ConfirmLabels {
  /** The first button, e.g. «Anular acta». */
  readonly action: string;
  /** What the second step asks, e.g. «¿Anular el acta nº 7? No se puede deshacer.» */
  readonly question: string;
  readonly confirm: string;
  readonly cancel: string;
  readonly working: string;
  readonly error: string;
}

type Step = 'idle' | 'asking' | 'working' | 'failed';

/**
 * A destructive action in two taps, so one slip at the court can't delete anything: the button
 * turns into a question with «Sí» and «Cancelar». No browser dialog (unreliable in an installed
 * iOS app). A failure keeps the question open with an alert, to retry or cancel.
 */
export function ConfirmButton({
  labels,
  onConfirm,
}: {
  labels: ConfirmLabels;
  onConfirm: () => Promise<void>;
}) {
  const [step, setStep] = useState<Step>('idle');
  const questionId = useId();

  if (step === 'idle') {
    return (
      <Button
        variant="quiet"
        className={styles.action}
        onClick={() => {
          setStep('asking');
        }}
      >
        {labels.action}
      </Button>
    );
  }

  const confirm = async () => {
    setStep('working');
    try {
      await onConfirm();
    } catch {
      setStep('failed');
    }
  };

  const working = step === 'working';
  return (
    <div role="group" aria-labelledby={questionId} className={styles.confirm}>
      <p id={questionId} className={styles.question}>
        {labels.question}
      </p>
      {step === 'failed' && (
        <p role="alert" className={styles.error}>
          {labels.error}
        </p>
      )}
      <div className={styles.buttons}>
        <Button variant="primary" disabled={working} onClick={() => void confirm()}>
          {working ? labels.working : labels.confirm}
        </Button>
        <Button
          variant="secondary"
          disabled={working}
          onClick={() => {
            setStep('idle');
          }}
        >
          {labels.cancel}
        </Button>
      </div>
    </div>
  );
}
