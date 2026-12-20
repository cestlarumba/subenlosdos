import { render, screen } from '@testing-library/react';
import { Loading } from './Loading';

describe('Loading', () => {
  it('announces the message and hides the drawing from screen readers', () => {
    const { container } = render(<Loading message="Abriendo el libro de actas…" />);
    expect(screen.getByRole('status')).toHaveTextContent('Abriendo el libro de actas…');
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
