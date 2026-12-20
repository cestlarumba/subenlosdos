import { combineResources, type Resource } from './useResource';

const ready = <T>(data: T): Resource<T> => ({ status: 'ready', data });
const loading: Resource<never> = { status: 'loading' };
const failed: Resource<never> = { status: 'error', error: new Error('x') };

describe('combineResources', () => {
  it('is ready only when both are', () => {
    expect(combineResources(ready(1), ready('b'))).toEqual(ready([1, 'b']));
    expect(combineResources(ready(1), loading)).toEqual(loading);
  });

  it('reports an error even while the other is loading', () => {
    expect(combineResources(loading, failed)).toBe(failed);
  });
});
