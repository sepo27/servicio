import express from 'express';
import { TBench } from '../../@spec/index.js';
import { errorHandler } from './errorHandler.js';
import { AppX } from './AppX.js';
import * as logMiddlewareModule from '../logging/logMiddleware.js';

describe('AppX', () => {
  let bench: TBench, expressAppMock: express.Express, app: AppX;

  beforeEach(() => {
    bench = new TBench();
    expressAppMock = bench.mock.express.getIRouter('app') as unknown as express.Express;
    app = new AppX(expressAppMock);
  });

  afterEach(() => {
    bench.reset();
  });

  it('useLog() uses logMiddleware without options and returns this', () => {
    const
      logMiddleware = () => {},
      logMiddlewareFactoryMock = jest
        .spyOn(logMiddlewareModule, 'logMiddleware')
        .mockReturnValue(logMiddleware);

    expect(app.useLog()).toBe(app);
    expect(logMiddlewareFactoryMock).toHaveBeenCalledTimes(1);
    expect(logMiddlewareFactoryMock).toHaveBeenCalledWith({});
    expect(expressAppMock.use).toHaveBeenCalledTimes(1);
    expect(expressAppMock.use).toHaveBeenCalledWith(logMiddleware);
  });

  it('useLog() uses logMiddleware with options', () => {
    const
      logMiddleware = () => {},
      logMiddlewareFactoryMock = jest
        .spyOn(logMiddlewareModule, 'logMiddleware')
        .mockReturnValue(logMiddleware),
      opts = { logger: console };

    app.useLog(opts);

    expect(logMiddlewareFactoryMock).toHaveBeenCalledTimes(1);
    expect(logMiddlewareFactoryMock).toHaveBeenCalledWith(opts);
    expect(expressAppMock.use).toHaveBeenCalledTimes(1);
    expect(expressAppMock.use).toHaveBeenCalledWith(logMiddleware);
  });

  it('useErrorHandler() registers the default error handler', () => {
    expect(app.useErrorHandler()).toBe(app);
    expect(expressAppMock.use).toHaveBeenCalledWith(errorHandler);
  });
});
