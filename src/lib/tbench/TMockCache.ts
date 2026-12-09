import { TMock } from './types.js';

/**
 * Re-usable cache for mocks.
 */
export class TMockCache {
  /**
   * Cache mock produced by factory.
   * Return is of type TMock which has '$clone' method to get clone of the mock.
   *
   * @param key
   * @param factory
   *
   * @return TMock
   */
  public mock(key: string, factory: () => jest.Mock): TMock {
    if (key in this.cache) {
      return this.cache[key];
    }

    const mock = this.clone(factory());
    this.cache[key] = mock;

    return mock;
  }

  /**
   * Converts a record with mock values into cachable getters.
   * Non-mock values remain as is.
   *
   * @param key
   * @param record
   */
  public mockRecord<T extends object>(key: string, record: T): T { // TODO: types ?
    return Object.keys(record).reduce((acc, prop) => {
      const value: unknown = Reflect.get(record, prop);

      if (jest.isMockFunction(value)) {
        const propCacheKey = [key, prop].join('.');

        return Object.defineProperty(acc, prop, {
          get: () => this.mock(propCacheKey, () => value),
        });
      }

      return acc;
    }, record);
  }

  /**
   * Clear cache registry.
   */
  public reset(): void {
    this.cache = {};
  }

  /*** Private ***/

  private clone(mock: jest.Mock): TMock {
    const tMock = mock as TMock;
    Object.defineProperty(tMock, '$clone', {
      get: () => this.clone(jest.fn(tMock.getMockImplementation())),
    });

    return tMock;
  }

  private cache: Record<string, TMock> = {};
}
