import { useEffect, useState } from 'react';

export type Resource<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly data: T }
  | { readonly status: 'error'; readonly error: Error };

type Settled<T> = Exclude<Resource<T>, { status: 'loading' }>;

const LOADING = { status: 'loading' } as const;

/** Combines two resources: error if either failed, loading until both are ready. */
export function combineResources<A, B>(a: Resource<A>, b: Resource<B>): Resource<[A, B]> {
  if (a.status === 'error') return a;
  if (b.status === 'error') return b;
  if (a.status === 'loading' || b.status === 'loading') return LOADING;
  return { status: 'ready', data: [a.data, b.data] };
}

/**
 * Runs an async loader and tracks its state. `load` must be stable (useCallback or module
 * scope); a new `load` starts a new load. Each result is tagged with the loader that produced
 * it, so "loading" is derived (no synchronous setState in the effect) and stale results are
 * ignored.
 */
export function useResource<T>(load: () => Promise<T>): Resource<T> {
  const [settled, setSettled] = useState<{ load: () => Promise<T>; result: Settled<T> } | null>(
    null,
  );

  useEffect(() => {
    let current = true;
    load().then(
      (data) => {
        if (current) setSettled({ load, result: { status: 'ready', data } });
      },
      (error: unknown) => {
        if (current) {
          const asError = error instanceof Error ? error : new Error(String(error));
          setSettled({ load, result: { status: 'error', error: asError } });
        }
      },
    );
    return () => {
      current = false;
    };
  }, [load]);

  return settled?.load === load ? settled.result : LOADING;
}
