import { ExpressMethod } from '../../lib/express/types.js';
import { HttpMethod, HttpStatus, SuccessResponse } from '../../lib/http-meta/index.js';
import { TBench } from '../../@spec/index.js';
import type { ExpressResponseMock } from '../../@spec/tbench/mock/types.js';
import { RouteAction, RouteEndpoint } from '../types.js';
import { Route } from './Route.js';

describe('Route', () => {
  let bench: TBench;

  beforeEach(() => {
    bench = new TBench();
  });

  afterEach(() => {
    bench.reset();
  });

  it('constructs from an endpoint object and exposes endpoint properties', () => {
    const
      endpoint: RouteEndpoint = { method: HttpMethod.POST, path: '/foo' },
      action: RouteAction = () => new SuccessResponse(),
      route = new Route(endpoint, action);

    expect(route.endpoint).toBe(endpoint);
    expect(route.action).toBe(action);
    expect(route.path).toBe(endpoint.path);
    expect(route.method).toEqual('post');
  });

  it('parses a string endpoint into method and path', () => {
    const route = new Route('PUT /bar/:id', () => new SuccessResponse());

    expect(route.endpoint).toEqual({ method: HttpMethod.PUT, path: '/bar/:id' });
    expect(route.path).toBe('/bar/:id');
    expect(route.method).toBe(ExpressMethod.PUT);
  });

  it('throws for invalid endpoint strings', () => {
    ['get /foo', 'POST bar', 'baz', ''].forEach(endpoint => {
      expect(() => new Route(endpoint, () => new SuccessResponse()))
        .toThrow(new Error(`Invalid route endpoint: ${endpoint}`));
    });
  });

  it('invokes the action with the request', async () => {
    const
      action = jest.fn(() => Promise.resolve(new SuccessResponse())),
      route = new Route('GET /foo', action),
      { req } = bench.mock.express;

    await runHandler(route);

    expect(action).toHaveBeenCalledWith(req);
  });

  it('handler() wraps to send the response status', async () => {
    const
      response = new SuccessResponse({ status: HttpStatus.ACCEPTED }),
      route = new Route('GET /foo', () => response),
      res = await runHandler(route);

    expect(res.status).toHaveBeenCalledWith(response.status);
    expect(res.send).toHaveBeenCalled();
    expect(res.send).toHaveBeenCalledAfter(res.status);
  });

  it('handler() wraps to send the response body', async () => {
    const
      body = { foo: 'bar' },
      response = new SuccessResponse({ status: HttpStatus.OK, body }),
      route = new Route('GET /foo', () => Promise.resolve(response)),
      res = await runHandler(route);

    expect(res.status).toHaveBeenCalledWith(response.status);
    expect(res.status).toHaveBeenCalledBefore(res.send);
    expect(res.send).toHaveBeenCalledWith(body);
  });

  it('handler() wraps to send the response headers', async () => {
    const
      headers = { 'x-header': 'abc' },
      response = new SuccessResponse({ status: HttpStatus.OK, headers }),
      route = new Route('GET /foo', () => Promise.resolve(response)),
      res = await runHandler(route);

    expect(res.status).toHaveBeenCalledWith(response.status);
    expect(res.set).toHaveBeenCalledWith(headers);
    expect(res.set).toHaveBeenCalledBefore(res.send);
    expect(res.send).toHaveBeenCalled();
  });

  it('handler() wraps to send response status, body, and headers together', async () => {
    const
      headers = { 'x-header': 'abc' },
      body = { ok: true },
      response = new SuccessResponse({ status: HttpStatus.OK, headers, body }),
      route = new Route('GET /foo', () => Promise.resolve(response)),
      res = await runHandler(route);

    expect(res.status).toHaveBeenCalledWith(response.status);
    expect(res.set).toHaveBeenCalledWith(headers);
    expect(res.send).toHaveBeenCalledWith(body);
  });

  it('handler() wraps to send without a body when the response has none', async () => {
    const
      response = new SuccessResponse(),
      route = new Route('GET /foo', () => response),
      res = await runHandler(route);

    expect(res.send).toHaveBeenCalledWith();
  });

  it('caches and reuses the Express request handler', () => {
    const route = new Route('GET /foo', () => new SuccessResponse());

    expect(route.handler).toBe(route.handler);
  });

  async function runHandler(route: Route): Promise<ExpressResponseMock> {
    const { req, res, next } = bench.mock.express;
    await route.handler(req, res, next);
    return res;
  }
});
