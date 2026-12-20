import { createContext } from 'react';
import type { Session, SignInMethod } from './types';

export type SessionState =
  | { readonly status: 'loading' }
  | { readonly status: 'signed-out' }
  | { readonly status: 'signed-in'; readonly session: Session };

export interface AuthContextValue {
  readonly state: SessionState;
  readonly signIn: (method?: SignInMethod) => Promise<void>;
  readonly signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
