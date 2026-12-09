import { TMockBag } from './TMockBag.js';
import { TMockCache } from './TMockCache.js';

class TestableTMockBag extends TMockBag {
  public getMockCache(): TMockCache {
    return this.cache;
  }
}

describe('TMockBag', () => {
  let mockBag: TestableTMockBag;

  beforeEach(() => {
    mockBag = new TestableTMockBag();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.resetAllMocks();
  });

  it('constructor initializes the mock cache', () => {
    expect(mockBag.getMockCache()).toBeInstanceOf(TMockCache);
  });

  it('reset() resets the cache and clears all mocks', () => {
    let cacheResetCalls = 0;
    const unrelatedMock = jest.fn();
    jest.spyOn(mockBag.getMockCache(), 'reset').mockImplementation(() => {
      cacheResetCalls += 1;
    });
    unrelatedMock();

    mockBag.reset();

    expect(cacheResetCalls).toBe(1);
    expect(unrelatedMock).not.toHaveBeenCalled();
  });
});
