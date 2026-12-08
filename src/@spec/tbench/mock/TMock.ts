import typia from 'typia';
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

  public get typia() {
    const self = this;

    return {
      get validator(): jest.SpyInstance<typia.IValidation<any>> {
        return self.cache.mock('typia', () => jest.fn());
      },
    };
  }

  public reset() {
    this.cache.reset();
    jest.clearAllMocks();
  }

  private readonly cache: MockCache;
}
