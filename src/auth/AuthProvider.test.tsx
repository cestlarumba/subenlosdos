import { act, render, screen } from '@testing-library/react';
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

describe('AuthProvider (failures and races)', () => {
  it('falls back to signed-out when restoring the session fails', async () => {
    const failing: AuthService = {
      getSession: () => Promise.reject(new Error('storage blocked')),
      signIn: () => Promise.resolve({ userId: 'u-x' as UserId, role: 'admin' }),
      signOut: () => Promise.resolve(),
    };
    render(
      <AuthProvider service={failing}>
        <Probe />
      </AuthProvider>,
    );
    expect(await screen.findByText('signed-out')).toBeInTheDocument();
  });

  it('does not let a slow session restore override a newer sign-in', async () => {
    let resolveRestore: (session: Session | null) => void = () => undefined;
    const slow: AuthService = {
      getSession: () => new Promise((resolve) => (resolveRestore = resolve)),
      signIn: () => Promise.resolve({ userId: 'u-x' as UserId, role: 'admin' }),
      signOut: () => Promise.resolve(),
    };
    render(
      <AuthProvider service={slow}>
        <Probe />
      </AuthProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'in' }));
    expect(await screen.findByText('signed-in')).toBeInTheDocument();

    await act(async () => {
      resolveRestore(null);
      await Promise.resolve();
    });
    expect(screen.getByText('signed-in')).toBeInTheDocument();
  });

  it('goes back to signed-out when the session ends elsewhere', async () => {
    let endSession: () => void = () => undefined;
    const service: AuthService = {
      ...stubAuth('member'),
      getSession: () => Promise.resolve({ userId: 'u-x' as UserId, role: 'member' }),
      onSignedOut: (listener) => {
        endSession = listener;
        return () => undefined;
      },
    };
    render(
      <AuthProvider service={service}>
        <Probe />
      </AuthProvider>,
    );
    expect(await screen.findByText('signed-in')).toBeInTheDocument();
    act(() => {
      endSession();
    });
    expect(screen.getByText('signed-out')).toBeInTheDocument();
  });
});
