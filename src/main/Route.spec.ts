import { HttpMethod, HttpStatus, SuccessResponse } from '../lib/http-meta/index.js';
import { RouteEndpoint, RouteEndpointStruct, RouteHandler } from './types.js';
import { Route } from './Route.js';
import { afterEach } from 'node:test';
import { TBench } from '../@spec/index.js';
import { ExpressResponseMock } from '../@spec/tbench/types.js';

describe('Route', () => {
  let bench: TBench;
  let defaultHandler: RouteHandler;

  beforeEach(() => {
    bench = new TBench();
    defaultHandler = () => Promise.resolve(new SuccessResponse());
  });

  afterEach(() => {
    bench.reset();
  });

  it('constructs with struct endpoint', () => {
    const endpoint: RouteEndpoint = { method: HttpMethod.POST, path: '/foo' },
      handler = () => Promise.resolve(new SuccessResponse()),
      route = new Route(endpoint, handler);

    expect(route.endpoint).toBe(endpoint);
    expect(route.handler).toBe(handler);
  });

  it('constructs with string endpoint (method + path format)', () => {
    const endpoint: RouteEndpoint = 'PUT /bar/:id',
      expectedEndpoint: RouteEndpointStruct = { method: HttpMethod.PUT, path: '/bar/:id' },
      handler = () => Promise.resolve(new SuccessResponse()),
      route = new Route(endpoint, handler);

    expect(route.endpoint).toEqual(expectedEndpoint);
  });

  it('errors out when incorrect endpoint string', () => {
    ['get /foo', 'POST bar', 'baz', ''].forEach(edp => {
      expect(() => new Route(edp, defaultHandler)).toThrow(new Error(`Invalid route endpoint: ${edp}`));
    });
  });

  it('getRequestHandler() wraps route handler to send http status', async () => {
    const
      response = new SuccessResponse(HttpStatus.ACCEPTED),
      route = new Route('GET /foo', () => response);

    const resMock = await runRouteRequestHandle(route);

    expect(resMock.status).toHaveBeenCalledWith(response.status);
    expect(resMock.send).toHaveBeenCalled();
    expect(resMock.send).toHaveBeenCalledAfter(resMock.status);
  });

  it('getRequestHandler() wraps route handler to send http body', async () => {
    const
      responseBody = { foo: 'bar' },
      response = new SuccessResponse({ status: HttpStatus.OK, body: responseBody }),
      route = new Route('GET /foo', () => Promise.resolve(response));

    const resMock = await runRouteRequestHandle(route);

    expect(resMock.status).toHaveBeenCalledWith(response.status);
    expect(resMock.status).toHaveBeenCalledBefore(resMock.send);
    expect(resMock.send).toHaveBeenCalledWith(responseBody);
  });

  it('getRequestHandler() wraps route handler to send http headers', async () => {
    const
      responseHeaders = { 'x-header': 'abc' },
      response = new SuccessResponse({ status: HttpStatus.OK, headers: responseHeaders }),
      route = new Route('GET /foo', () => Promise.resolve(response));

    const resMock = await runRouteRequestHandle(route);

    expect(resMock.status).toHaveBeenCalledWith(response.status);
    expect(resMock.set).toHaveBeenCalledWith(responseHeaders);
    expect(resMock.set).toHaveBeenCalledBefore(resMock.send);
    expect(resMock.send).toHaveBeenCalled();
  });

  it('getRequestHandler() wraps route handler to send http status, body and headers', async () => {
    const
      responseHeaders = { 'x-header': 'abc' },
      responseBody = { ok: true },
      response = new SuccessResponse({ status: HttpStatus.OK, headers: responseHeaders, body: responseBody }),
      route = new Route('GET /foo', () => Promise.resolve(response));

    const resMock = await runRouteRequestHandle(route);

    expect(resMock.status).toHaveBeenCalledWith(response.status);
    expect(resMock.set).toHaveBeenCalledWith(responseHeaders);
    expect(resMock.send).toHaveBeenCalledWith(responseBody);
  });

  it('getRequestHandler() caches & reuses returned request handler', () => {
    const route = new Route('GET /foo', () => new SuccessResponse());
    const reqHandler1 = route.getRequestHandler();
    const reqHandler2 = route.getRequestHandler();

    expect(reqHandler1).toBe(reqHandler2);
  });

  /*** Private ***/

  async function runRouteRequestHandle(route: Route): Promise<ExpressResponseMock> {
    const resMock = bench.mock.express.res;
    await route.getRequestHandler()(bench.mock.express.req, resMock, bench.mock.express.next);
    return resMock;
  }
});
