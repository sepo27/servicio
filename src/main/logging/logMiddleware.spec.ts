import { TBench } from '../../@spec/index.js';
import { logMiddleware } from './logMiddleware.js';
import * as loggerFactoryModule from './loggerFactory.js';
import { Logger, LoggerFactory } from './types.js';
import express from 'express';

const logRequestsTestData = [
  { req: 'success', status: 200, expectedLog: 'info' },
  { req: 'error', status: 400, expectedLog: 'error' },
];

describe('logMiddleware()', () => {
  let bench: TBench, loggerFactoryMock: jest.MockInstance<any, any>, loggerMock: Logger;

  beforeEach(() => {
    bench = new TBench();

    loggerMock = bench.mock.logger;
    loggerFactoryMock = jest
      .spyOn(loggerFactoryModule, 'loggerFactory')
      .mockReturnValue(loggerMock);
  });

  afterEach(() => {
    bench.reset();
  });

  it('attaches default logger to request and calls next', () => {
    const reqMock = bench.mock.express.req;

    logMiddleware()(reqMock, bench.mock.express.res, bench.mock.express.next);

    // @ts-ignore: Define proper type in ExpressMock ?
    expect(reqMock.log).toBe(loggerMock);
    expect(loggerFactoryMock).toHaveBeenCalledTimes(1);
    expect(loggerFactoryMock).toHaveBeenCalledWith(reqMock);
    expect(bench.mock.express.next).toHaveBeenCalledTimes(1);
    expect(bench.mock.express.next).toHaveBeenCalledWith();
  });

  it('attaches custom logger to request', () => {
    const reqMock = bench.mock.express.req;
    const customLog: any = { custom: 'log' };

    logMiddleware({
      logger: customLog,
    })(reqMock, bench.mock.express.res, bench.mock.express.next);

    // @ts-ignore: Define proper type in ExpressMock ?
    expect(reqMock.log).toBe(customLog);
    expect(loggerFactoryMock).not.toHaveBeenCalled();
    expect(bench.mock.express.next).toHaveBeenCalledTimes(1);
    expect(bench.mock.express.next).toHaveBeenCalledWith();
  });

  it('attaches custom logger from to request', () => {
    const reqMock = bench.mock.express.req;
    reqMock.query.verbose = 'vvv';

    // @ts-ignore
    const customLogFactory: LoggerFactory = (req: express.Request) => ({
      logger: req.query.verbose,
    });

    logMiddleware({
      logger: customLogFactory,
    })(reqMock, bench.mock.express.res, bench.mock.express.next);

    // @ts-ignore: Define proper type in ExpressMock ?
    expect(reqMock.log).toEqual({ logger: 'vvv' });
    expect(loggerFactoryMock).not.toHaveBeenCalled();
    expect(bench.mock.express.next).toHaveBeenCalledTimes(1);
    expect(bench.mock.express.next).toHaveBeenCalledWith();
  });

  // TODO: test log string being logged ?
  it.each(logRequestsTestData)('logs $req requests by option', ({ status, expectedLog }) => {
    const
      resMock = bench.mock.express.res,
      nextMock = bench.mock.express.next;

    resMock.statusCode = status;

    logMiddleware({
      logRequests: true,
    })(bench.mock.express.req, resMock, nextMock);

    expect(resMock.on).toHaveBeenCalledTimes(1);
    expect(resMock.on.mock.calls[0][0]).toBe('finish');
    expect(nextMock).toHaveBeenCalledTimes(1);
    expect(nextMock).toHaveBeenCalledAfter(resMock.on);

    const resCallback = resMock.on.mock.calls[0][1];
    expect(resCallback).toBeDefined();

    resCallback();

    // @ts-ignore: TODO
    expect(loggerMock[expectedLog]).toHaveBeenCalledTimes(1);
  });
});
