/**
 * Supabase Auth adapter. The role comes from the signed-in user's `players` row (the database
 * enforces it too, via RLS). Local database: email/password logins from the seed. Google
 * sign-in arrives with the Deploy milestone.
 */
import { ROLES, type UserId } from '@/domain/types';
import type { ClubClient } from '@/supabase/client';
import type { AuthService, Session, SignInMethod } from '../types';

export function createSupabaseAuth(client: ClubClient): AuthService {
  const sessionFor = async (userId: string): Promise<Session> => {
    const { data, error } = await client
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
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      return data.session ? sessionFor(data.session.user.id) : null;
    },
    signIn: async (method?: SignInMethod) => {
      if (method?.kind !== 'password') {
        throw new Error('Only the local email/password logins exist until Google is set up.');
      }
      const { data, error } = await client.auth.signInWithPassword({
        email: method.email,
        password: method.password,
      });
      if (error) throw error;
      return sessionFor(data.user.id);
    },
    signOut: async () => {
      const { error } = await client.auth.signOut();
      if (error) throw error;
    },
  };
}
