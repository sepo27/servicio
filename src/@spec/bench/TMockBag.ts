import typia from 'typia';
import { TMockBag as LibTMockBag } from '../../lib/tbench/TMockBag.js';
import { ExpressMock } from './mocks/express/ExpressMock.js';
import { loggerMock, LoggerMock } from './mocks/loggerMock.js';

export class TMockBag extends LibTMockBag {
  constructor() {
    super();
    this.express = new ExpressMock(this.cache);
    this.logger = loggerMock(this.cache);
  }

  public readonly express: ExpressMock;
  public readonly logger: LoggerMock;

  public get typia() {
    const self = this;

    return {
      get validator(): jest.SpyInstance<typia.IValidation<any>> {
        return self.cache.mock('typia', () => jest.fn());
      },
    };
  }
}
