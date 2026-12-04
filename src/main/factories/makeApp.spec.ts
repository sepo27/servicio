import express from 'express';
import { AppX } from '../app/AppX.js';
import { makeApp } from './makeApp.js';
import { mixinProxy } from './mixinProxy.js';

jest.mock('express', () => jest.fn());
jest.mock('./mixinProxy.js', () => ({ mixinProxy: jest.fn() }));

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
});
