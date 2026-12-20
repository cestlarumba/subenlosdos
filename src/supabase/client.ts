/**
 * The one Supabase client, shared by the data and auth adapters so both see the same session.
 * Created on first use: the JSON data source never touches it.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { appConfig } from '@/config/app';
import type { Database } from './database.types';

export type ClubClient = SupabaseClient<Database>;

let client: ClubClient | undefined;

export function getSupabase(): ClubClient {
  if (!client) {
    const { url, publishableKey } = appConfig.supabase;
    if (!url || !publishableKey) {
      throw new Error(
        'VITE_DATA_SOURCE=supabase needs VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (see .env.example).',
      );
    }
    client = createClient<Database>(url, publishableKey);
  }
  return client;
}
