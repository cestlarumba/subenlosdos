import { appConfig, type DataSource } from '@/config/app';
import { getSupabase } from '@/supabase/client';
import { createFakeAuth } from './fake/fakeAuth';
import { createSupabaseAuth } from './supabase/supabaseAuth';
import type { AuthService } from './types';

/** Auth follows the data source: JSON ⇒ fake auth; Supabase ⇒ Supabase Auth (same client). */
const factories: Record<DataSource, () => AuthService> = {
  local: () => createFakeAuth(appConfig.fakeAuth),
  supabase: () => createSupabaseAuth(getSupabase()),
};

export function createAuth(source: DataSource): AuthService {
  return factories[source]();
}
