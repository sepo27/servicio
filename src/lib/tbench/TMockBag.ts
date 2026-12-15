import { TMockCache } from './TMockCache.js';

/**
 * Utility container to hold project's mocks.
 */
export class TMockBag {
  constructor() {
    this.cache = new TMockCache();
  }

  /**
   * Reset jest mocks and cache.
   */
  public reset(): void {
    this.cache.reset();
    jest.clearAllMocks();
    jest.restoreAllMocks();
  }

  protected cache: TMockCache;
}
