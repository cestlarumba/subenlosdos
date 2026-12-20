import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AuthProvider, type AuthService, type SignInMethod } from '@/auth';
import { copy } from '@/copy/es';
import type { UserId } from '@/domain/types';
import { LoginPage } from './LoginPage';

const devLogins = {
  password: 'pw',
  users: [
    { name: 'Miguel', email: 'miguel@local' },
    { name: 'Maxi', email: 'maxi@local' },
  ],
};

function renderLogin(signIn: AuthService['signIn'], logins: typeof devLogins | null) {
  const service: AuthService = {
    getSession: () => Promise.resolve(null),
    signIn,
    signOut: () => Promise.resolve(),
  };
  render(
    <MemoryRouter>
      <AuthProvider service={service}>
        <LoginPage devLogins={logins} />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  it('offers one button per local login and signs in with that one', async () => {
    const calls: (SignInMethod | undefined)[] = [];
    renderLogin((method) => {
      calls.push(method);
      return Promise.resolve({ userId: 'u' as UserId, role: 'member' });
    }, devLogins);
    expect(screen.queryByRole('button', { name: copy.login.signIn })).toBeNull();
    await userEvent.click(await screen.findByRole('button', { name: copy.login.devAs('Maxi') }));
    expect(calls).toEqual([{ kind: 'password', email: 'maxi@local', password: 'pw' }]);
  });

  it('shows only the Google button without local logins, and reports failures', async () => {
    renderLogin(() => Promise.reject(new Error('no')), null);
    expect(screen.queryByRole('button', { name: copy.login.devAs('Maxi') })).toBeNull();
    await userEvent.click(await screen.findByRole('button', { name: copy.login.signIn }));
    expect(await screen.findByRole('alert')).toHaveTextContent(copy.login.signInError);
  });
});
