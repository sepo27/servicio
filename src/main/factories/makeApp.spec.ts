import express from 'express';
import { AppX } from '../app/AppX.js';
import { makeApp } from './makeApp.js';
import { mixinProxy } from './mixinProxy.js';
import type { Logger } from '../logging/types.js';

jest.mock('express', () => jest.fn());
jest.mock('../app/AppX.js', () => ({ AppX: jest.fn() }));
jest.mock('./mixinProxy.js', () => ({ mixinProxy: jest.fn() }));
jest.mock('@rapidoc/express', () => ({ rapidoc: jest.fn() }));

describe('makeApp()', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates an app by combining AppX with Express and returns the proxy', () => {
    const
      expressApp = {} as express.Express,
      app = {} as ReturnType<typeof makeApp>;

    jest.mocked(express).mockReturnValue(expressApp);
    jest.mocked(mixinProxy).mockReturnValue(app);

    expect(makeApp()).toBe(app);
    expect(mixinProxy).toHaveBeenCalledTimes(1);
    expect(mixinProxy).toHaveBeenCalledWith(expect.any(AppX), expressApp);
  });

  it('passes factory options to AppX', () => {
    const
      // TODO; use TBench logger ?
      logger: Logger = {
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        log: jest.fn(),
        debug: jest.fn(),
      },
      expressApp = { use: jest.fn() } as unknown as express.Express,
      app = {} as ReturnType<typeof makeApp>;

    jest.mocked(express).mockReturnValue(expressApp);
    jest.mocked(mixinProxy).mockReturnValue(app);

    makeApp({ log: logger });

    expect(AppX).toHaveBeenCalledWith(expressApp, { log: logger });
  });
});
