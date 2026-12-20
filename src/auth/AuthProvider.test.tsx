import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { UserId } from '@/domain/types';
import { AuthProvider } from './AuthProvider';
import type { AuthService, Session } from './types';
import { useAuth, useIsAdmin } from './useAuth';

function Probe() {
  const { state, signIn, signOut } = useAuth();
  const isAdmin = useIsAdmin();
  return (
    <div>
      <p>{state.status}</p>
      <p>{isAdmin ? 'admin' : 'not-admin'}</p>
      <button onClick={() => void signIn()}>in</button>
      <button onClick={() => void signOut()}>out</button>
    </div>
  );
}

function stubAuth(role: Session['role']): AuthService {
  let session: Session | null = null;
  return {
    getSession: () => Promise.resolve(session),
    signIn: () => Promise.resolve((session = { userId: 'u-x' as UserId, role })),
    signOut: () => Promise.resolve(void (session = null)),
  };
}

describe('AuthProvider', () => {
  it('moves loading → signed-out → signed-in → signed-out', async () => {
    render(
      <AuthProvider service={stubAuth('admin')}>
        <Probe />
      </AuthProvider>,
    );
    expect(await screen.findByText('signed-out')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'in' }));
    expect(await screen.findByText('signed-in')).toBeInTheDocument();
    expect(screen.getByText('admin')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'out' }));
    expect(await screen.findByText('signed-out')).toBeInTheDocument();
  });

  it('reports members as non-admin', async () => {
    render(
      <AuthProvider service={stubAuth('member')}>
        <Probe />
      </AuthProvider>,
    );
    await userEvent.click(await screen.findByRole('button', { name: 'in' }));
    expect(await screen.findByText('not-admin')).toBeInTheDocument();
  });
});
