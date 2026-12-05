export class MockCache {
  constructor() {
    this.cache = {};
  }

  public mock(key: string, factory: () => jest.Mock): jest.Mock {
    if (key in this.cache) {
      return this.cache[key];
    }

    const mock = factory();
    this.cache[key] = mock;

    return mock;
  }

  public mockRecord(key: string, record: Record<string, jest.Mock>) {
    const self = this;

    return Object.keys(record).reduce((acc, prop) => Object.defineProperty(acc, prop, {
      get() {
        const propKey = [key, prop].join('.');
        return self.mock(propKey, () => record[prop]);
      },
    }), {});
  }

  public reset() {
    this.cache = {};
  }

  private cache: Record<string, jest.Mock>;
}
