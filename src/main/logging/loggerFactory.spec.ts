import { TBench } from '../../@spec/index.js';
import { loggerFactory, loggerVerbosityScale } from './loggerFactory.js';
import * as nodelogModule from '../../lib/nodelog/Nodelog.js';

describe('loggerFactory.spec', () => {
  let bench: TBench, loggerCtorMock: jest.MockInstance<any, any>, loggerInstanceMock: any;

  beforeEach(() => {
    bench = new TBench();
    loggerInstanceMock = {
      setVerbosityLevel: jest.fn(),
    };
    loggerCtorMock = jest.spyOn(nodelogModule, 'Nodelog').mockReturnValue(loggerInstanceMock);
  });

  afterEach(() => {
    bench.reset();
  });

  it('makes logger without debug in request by default', () => {
    const reqMock = bench.mock.express.req;
    reqMock.query = {};

    const logger = loggerFactory(reqMock);

    expect(loggerCtorMock).toHaveBeenCalledTimes(1);
    expect(loggerCtorMock).toHaveBeenCalledWith({
      verbosityScale: loggerVerbosityScale,
    });
    expect(logger).toBe(loggerInstanceMock);
  });

  it('makes logger WITH debug in request', () => {
    const reqMock = bench.mock.express.req;
    reqMock.query = { debug: '' };

    loggerFactory(reqMock);

    expect(loggerInstanceMock.setVerbosityLevel).toHaveBeenCalledWith(1);
  });
});
