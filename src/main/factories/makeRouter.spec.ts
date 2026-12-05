import express from 'express';
import { TBench } from '../../@spec/index.js';
import * as mixinProxyModule from './mixinProxy.js';
import { RouterX } from '../routing/RouterX.js';
import { makeRouter } from './makeRouter.js';

describe('makeRouter()', () => {
  let bench: TBench;

  beforeEach(() => {
    bench = new TBench();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    bench.reset();
  });

  it('creates a router by combining RouterX with Express and returns the proxy', () => {
    const
      path = '/foo',
      irouter = bench.mock.express.getRoutable(),
      router = {} as ReturnType<typeof makeRouter>;

    const
      expressRouterFactoryMock = jest.spyOn(express, 'Router').mockReturnValue(irouter),
      mixinProxyMock = jest.spyOn(mixinProxyModule, 'mixinProxy').mockReturnValue(router);

    expect(makeRouter(path)).toBe(router);
    expect(expressRouterFactoryMock).toHaveBeenCalledTimes(1);
    expect(mixinProxyMock).toHaveBeenCalledTimes(1);
    expect(mixinProxyMock).toHaveBeenCalledWith(expect.any(RouterX), irouter);
    expect(mixinProxyMock).toHaveBeenCalledWith(expect.objectContaining({ path }), irouter);
  });

  it('creates a router without options', () => {
    const opts: express.RouterOptions = { mergeParams: true };

    const expressRouterFactoryMock = jest.spyOn(express, 'Router');
    jest.spyOn(mixinProxyModule, 'mixinProxy');

    makeRouter('/foo', opts);

    expect(expressRouterFactoryMock).toHaveBeenCalledTimes(1);
    expect(expressRouterFactoryMock).toHaveBeenCalledWith(opts);
  });
});
