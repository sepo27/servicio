import express from 'express';
import { TBench } from '../../@spec/index.js';
import { errorHandler } from './errorHandler.js';
import { AppX } from './AppX.js';

describe('AppX', () => {
  let bench: TBench;

  beforeEach(() => {
    bench = new TBench();
  });

  afterEach(() => {
    bench.reset();
  });

  it('useErrorHandler() registers the default error handler', () => {
    const
      expressApp = bench.mock.express.getRoutable('app') as unknown as express.Express,
      app = new AppX(expressApp);

    expect(app.useErrorHandler()).toBe(app);
    expect(expressApp.use).toHaveBeenCalledWith(errorHandler);
  });
});
