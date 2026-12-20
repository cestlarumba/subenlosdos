import type { DataSource } from '@/config/app';
import { createLocalRepositories } from './local/localRepositories';
import type { Repositories } from './repositories';

/** One factory per data source (config: appConfig.dataSource). Add Supabase here later. */
const factories: Record<DataSource, () => Repositories> = {
  local: () => createLocalRepositories(),
};

export function createRepositories(source: DataSource): Repositories {
  return factories[source]();
}
