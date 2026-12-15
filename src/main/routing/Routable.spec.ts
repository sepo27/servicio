import express from 'express';
import { TBench } from '../../@spec/index.js';
import { HttpMethod, SuccessResponse } from '../../lib/http-meta/index.js';
import * as makeRouteModule from '../factories/makeRoute.js';
import { Route } from '../route/Route.js';
import { Routable } from './Routable.js';
import { RouterX } from './RouterX.js';
import { Router } from './Router.js';
import type { RouteAction, RouteEndpoint } from '../route/types.js';

describe('Routable', () => {
  let bench: TBench;

  beforeEach(() => {
    bench = new TBench();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    bench.reset();
  });

  it.each(Object.values(HttpMethod))('useRoute() registers a %s route with its Express method', method => {
    const
      register = jest.fn(),
      router = { [method.toLowerCase()]: register } as unknown as express.IRouter,
      route = new Route({ method, path: '/foo' }, () => new SuccessResponse()),
      routable = new TestRoutable(router);

    routable.useRoute(route);

    expect(register).toHaveBeenCalledTimes(1);
    expect(register).toHaveBeenCalledWith(route.path, route.handler);
  });

  it('useRoute() creates and registers a route from inline parameters', () => {
    const
      register = jest.fn(),
      router = { get: register } as unknown as express.IRouter,
      endpoint: RouteEndpoint = { method: HttpMethod.GET, path: '/foo' },
      action: RouteAction<any> = () => new SuccessResponse(),
      route = new Route(endpoint, action),
      routable = new TestRoutable(router),
      makeRouteMock = jest.spyOn(makeRouteModule, 'makeRoute').mockReturnValue(route);

    routable.useRoute(endpoint, action);

    expect(makeRouteMock).toHaveBeenCalledTimes(1);
    expect(makeRouteMock).toHaveBeenCalledWith(endpoint, action);
    expect(register).toHaveBeenCalledWith(route.path, route.handler);
  });

  it('useRoute() passes the inline validate option to the route', () => {
    const
      { validator } = bench.mock.typia,
      register = jest.fn(),
      router = { get: register } as unknown as express.IRouter,
      endpoint: RouteEndpoint = { method: HttpMethod.GET, path: '/foo' },
      action: RouteAction<any> = () => new SuccessResponse(),
      route = new Route(endpoint, action),
      validateMock = jest.spyOn(route, 'validate'),
      routable = new TestRoutable(router);

    jest.spyOn(makeRouteModule, 'makeRoute').mockReturnValue(route);

    routable.useRoute(endpoint, action, { validate: validator as any });

    expect(validateMock).toHaveBeenCalledWith(validator);
  });

  it('useRouter() mounts a nested router at its path', () => {
    const
      parentIRouterMock = bench.mock.express.irouter,
      childIRouterMock = bench.mock.express.irouter,
      routable = new TestRoutable(parentIRouterMock),
      router = new RouterX('/foo', childIRouterMock);

    routable.useRouter(router as Router);

    expect(parentIRouterMock.use).toHaveBeenCalledWith(router.path, childIRouterMock);
  });

  it('exposes used routes', () => {
    const routable = new TestRoutable(bench.mock.express.irouter);
    const route = new Route('GET /', () => new SuccessResponse());

    routable.useRoute(route);

    expect(routable.usedRoutes).toEqual([route]);
  });

  it('exposes used routers', () => {
    const
      routable = new TestRoutable(bench.mock.express.irouter),
      router = new RouterX('/foo', {} as any);

    routable.useRouter(router as Router);

    expect(routable.usedRouters).toEqual([router]);
  });
});

class TestRoutable extends Routable<express.IRouter> {
  constructor(router: express.IRouter) {
    super(router);
  }
}
