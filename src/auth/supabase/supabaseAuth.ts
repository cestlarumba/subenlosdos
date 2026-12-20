/**
 * Supabase Auth adapter. The role comes from the signed-in user's `players` row (the database
 * enforces it too, via RLS). Local database: email/password logins from the seed. Google
 * sign-in arrives with the Deploy milestone.
 *
 * `getClient` is only called inside async methods and the subscription, so missing settings
 * end up signed out with an error message instead of a blank page.
 */
import { ROLES, type UserId } from '@/domain/types';
import type { ClubClient } from '@/supabase/client';
import type { AuthService, Session, SignInMethod } from '../types';

export function createSupabaseAuth(getClient: () => ClubClient): AuthService {
  const sessionFor = async (userId: string): Promise<Session> => {
    const { data, error } = await getClient()
      .from('players')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw new Error(`Reading the player's role: ${error.message}`);
    // A login without a player row (shouldn't happen: invite-only) only gets to read.
    const role = ROLES.find((r) => r === data?.role) ?? 'member';
    return { userId: userId as UserId, role };
  };

  return {
    getSession: async () => {
      const { data, error } = await getClient().auth.getSession();
      if (error) throw error;
      return data.session ? sessionFor(data.session.user.id) : null;
    },
    signIn: async (method?: SignInMethod) => {
      if (method?.kind !== 'password') {
        throw new Error('Only the local email/password logins exist until Google is set up.');
      }
      const { data, error } = await getClient().auth.signInWithPassword({
        email: method.email,
        password: method.password,
      });
      if (error) throw error;
      return sessionFor(data.user.id);
    },
    signOut: async () => {
      const { error } = await getClient().auth.signOut();
      if (error) throw error;
    },
    // Supabase reports SIGNED_OUT for sign-outs in other tabs and for sessions that can no
    // longer be refreshed (expired, revoked).
    onSignedOut: (listener) => {
      let client: ClubClient;
      try {
        client = getClient();
      } catch {
        return () => undefined;
      }
      const { data } = client.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') listener();
      });
      return () => {
        data.subscription.unsubscribe();
      };
    },
  };
}
