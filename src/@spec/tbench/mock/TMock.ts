import { MockCache } from './MockCache.js';
import { ExpressMock } from './ExpressMock.js';

export class TMock {
  constructor() {
    this.cache = new MockCache();
    this.express = new ExpressMock(this.cache);
  }

  public readonly express: ExpressMock;

  public reset() {
    this.cache.reset();
    jest.clearAllMocks();
  }

  private readonly cache: MockCache;
}
