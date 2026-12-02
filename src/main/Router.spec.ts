import express from 'express';
import { Router } from './Router.js';
import { TBench } from '../@spec/index.js';
import { ExpressRouterMethod } from '../lib/express/types.js';

describe('Router', () => {
  let bench: TBench;

  beforeEach(() => {
    bench = new TBench();
  });

  afterEach(() => {
    bench.reset();
  });

  it('static create() instantiates router with path and internal express router', () => {
    const path = '/users';
    const expressRouterMock = bench.mock.express.routable;

    jest.spyOn(express, 'Router').mockReturnValue(expressRouterMock);

    const router = Router.create(path);

    expect(router.path).toBe(path);
    // @ts-ignore
    expect(router.expressRouter).toBe(expressRouterMock);
  });

  it('passes through native express router methods', () => {
    const expressRouterMock = bench.mock.express.routable;
    jest.spyOn(express, 'Router').mockReturnValue(expressRouterMock);

    const router = Router.create('/foo/bar');
    const dummyRouterArgs = ['foo', 'bar ='];

    for (const routerMethod of Object.values(ExpressRouterMethod)) {
      // @ts-ignore: TODO
      router[routerMethod](...dummyRouterArgs);
      // @ts-ignore
      expect(expressRouterMock[routerMethod]).toHaveBeenCalledWith(...dummyRouterArgs);
    }
  });

  // it('exposes express router', () => {
  //   const { routable: routerMock } = bench.mock.express;
  //   jest.spyOn(express, 'Router').mockReturnValue(routerMock);
  //
  //   expect(new Router('/bar').getExpressRouter()).toBe(routerMock);
  // });

  // it('returns the same express router instance', () => {
  //   const routerMock1 = { router: '1' }, routerMock2 = { router: '2' };
  //
  //   let counter = 0;
  //   // @ts-ignore
  //   jest.spyOn(express, 'Router').mockImplementation(() => {
  //     switch (counter) {
  //     case 0:
  //       counter++;
  //       return routerMock1;
  //     case 1:
  //       counter++;
  //       return routerMock2;
  //     default:
  //       throw new Error('Unknown counter');
  //     }
  //   });
  //
  //   const router = new Router('/xzc');
  //   const expressRouter1 = router.getExpressRouter();
  //   const expressRouter2 = router.getExpressRouter();
  //
  //   expect(expressRouter1).toBe(expressRouter2);
  // });
});
