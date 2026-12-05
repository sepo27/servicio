import { MockCache } from './MockCache.js';
import { ExpressMock } from './ExpressMock.js';
import { Logger } from '../../../main/logging/types.js';
import { loggerMock } from './loggerMock.js';

export class TMock {
  constructor() {
    this.cache = new MockCache();
    this.express = new ExpressMock(this.cache);
    this.logger = loggerMock(this.cache);
  }

  public readonly express: ExpressMock;
  public readonly logger: Logger; // TODO: type Logger ?

  public reset() {
    this.cache.reset();
    jest.clearAllMocks();
  }

  private readonly cache: MockCache;
}
