import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmButton } from './ConfirmButton';

const labels = {
  action: 'Anular',
  question: '¿Seguro?',
  confirm: 'Sí, anular',
  cancel: 'Cancelar',
  working: 'Anulando…',
  error: 'No se pudo.',
};

describe('ConfirmButton', () => {
  it('asks first, and does nothing when cancelled', async () => {
    const onConfirm = vi.fn(() => Promise.resolve());
    render(<ConfirmButton labels={labels} onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole('button', { name: 'Anular' }));
    expect(screen.getByRole('group', { name: '¿Seguro?' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Anular' })).toBeVisible();
  });

  it('runs the action on the second tap', async () => {
    const onConfirm = vi.fn(() => Promise.resolve());
    render(<ConfirmButton labels={labels} onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole('button', { name: 'Anular' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sí, anular' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('keeps the question open with an alert when the action fails', async () => {
    const onConfirm = vi.fn(() => Promise.reject(new Error('offline')));
    render(<ConfirmButton labels={labels} onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole('button', { name: 'Anular' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sí, anular' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo.');
    expect(screen.getByRole('button', { name: 'Sí, anular' })).toBeEnabled();
  });
});
