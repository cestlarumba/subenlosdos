import { appConfig, type DataSource } from '@/config/app';
import { createFakeAuth } from './fake/fakeAuth';
import type { AuthService } from './types';

/** Auth follows the data source: local data ⇒ fake auth; Supabase later ⇒ Supabase Auth. */
const factories: Record<DataSource, () => AuthService> = {
  local: () => createFakeAuth(appConfig.fakeAuth),
};

export function createAuth(source: DataSource): AuthService {
  return factories[source]();
}
