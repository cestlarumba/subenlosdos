import { render, screen } from '@testing-library/react';
import { copy } from '@/copy/es';
import { App } from './App';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [false, vi.fn()],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: vi.fn(),
  }),
}));

describe('App', () => {
  it('renders the club name and the empty-state copy', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: copy.placeholder.title })).toBeVisible();
    expect(screen.getByText(copy.placeholder.body)).toBeVisible();
  });

  it('shows the build stamp', () => {
    render(<App />);
    expect(screen.getByText(/^Versión /)).toBeInTheDocument();
  });
});
