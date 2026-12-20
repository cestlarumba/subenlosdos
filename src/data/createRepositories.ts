import type { DataSource } from '@/config/app';
import { getSupabase } from '@/supabase/client';
import { createLocalRepositories } from './local/localRepositories';
import type { Repositories } from './repositories';
import { createSupabaseRepositories } from './supabase/supabaseRepositories';

/** One factory per data source (config: appConfig.dataSource). */
const factories: Record<DataSource, () => Repositories> = {
  local: () => createLocalRepositories(),
  supabase: () => createSupabaseRepositories(getSupabase()),
};

export function createRepositories(source: DataSource): Repositories {
  return factories[source]();
}
