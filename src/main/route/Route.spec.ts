import { ExpressMethod } from '../../lib/express/types.js';
import { BadRequestError, HttpMethod, HttpStatus, SuccessResponse } from '../../lib/http-meta/index.js';
import { TBench } from '../../@spec/index.js';
import { RouteAction, RouteEndpoint, RouteSchema, RouteSpec } from './types.js';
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
      action: RouteAction<any> = () => new SuccessResponse(),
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

  it('accepts a default success response for a route with a literal OK status', () => {
    interface OkRouteSpec extends RouteSpec {
      response: { status: HttpStatus.OK }
    }

    const route = new Route<OkRouteSpec>('GET /foo', () => new SuccessResponse());

    expect(route).toBeInstanceOf(Route);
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
      route = new Route('GET /foo', action);

    const { req } = await runRouteHandler(route);

    expect(action).toHaveBeenCalledWith(req);
  });

  it('handler() wraps to send the response status', async () => {
    const
      response = new SuccessResponse({ status: HttpStatus.ACCEPTED }),
      route = new Route('GET /foo', () => response),
      { res } = await runRouteHandler(route);

    expect(res.status).toHaveBeenCalledWith(response.status);
    expect(res.send).toHaveBeenCalled();
    expect(res.send).toHaveBeenCalledAfter(res.status);
  });

  it('handler() wraps to send the response body', async () => {
    const
      body = { foo: 'bar' },
      response = new SuccessResponse({ status: HttpStatus.OK, body }),
      route = new Route('GET /foo', () => Promise.resolve(response)),
      { res } = await runRouteHandler(route);

    expect(res.status).toHaveBeenCalledWith(response.status);
    expect(res.status).toHaveBeenCalledBefore(res.send);
    expect(res.send).toHaveBeenCalledWith(body);
  });

  it('handler() wraps to send the response headers', async () => {
    const
      headers = { 'x-header': 'abc' },
      response = new SuccessResponse({ status: HttpStatus.OK, headers }),
      route = new Route('GET /foo', () => Promise.resolve(response)),
      { res } = await runRouteHandler(route);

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
      { res } = await runRouteHandler(route);

    expect(res.status).toHaveBeenCalledWith(response.status);
    expect(res.set).toHaveBeenCalledWith(headers);
    expect(res.send).toHaveBeenCalledWith(body);
  });

  it('handler() wraps to send without a body when the response has none', async () => {
    const
      response = new SuccessResponse(),
      route = new Route('GET /foo', () => response),
      { res } = await runRouteHandler(route);

    expect(res.send).toHaveBeenCalledWith();
  });

  it('caches and reuses the Express request handler', () => {
    const route = new Route('GET /foo', () => new SuccessResponse());

    expect(route.handler).toBe(route.handler);
  });

  it('validate() accepts request validator and returns this', () => {
    const route = new Route('GET /foo', () => new SuccessResponse());
    expect(route.validate(bench.mock.typia.validator as any)).toBe(route);
  });

  it('handler invokes normally when request validation passes', () => {
    const response = new SuccessResponse({
      status: HttpStatus.CREATED,
    });

    const validator = bench.mock.typia.validator.mockReturnValue({
      success: true,
      data: {},
    });

    const route = new Route('GET /foo', () => response).validate(validator as any);

    expect(runRouteHandler(route)).resolves.not.toThrow();
  });

  it('handler throws bad request error when request validation fails', async () => {
    const validator = bench.mock.typia.validator.mockReturnValue({
      success: false,
      errors: [
        {
          path: '$input.body.name',
          expected: 'string',
          value: undefined,
          description: 'Dummy desc',
        },
        {
          path: '$input.body.sex',
          expected: '("female" | "male")',
          value: undefined,
          description: 'Dummy desc',
        },
      ],
      data: null,
    });

    const expectedErrResBody = {
      errors: {
        'body.name': {
          path: 'body.name',
          message: 'Value "undefined" does not match expected: string',
        },
        'body.sex': {
          path: 'body.sex',
          message: 'Value "undefined" does not match expected: ("female" | "male")',
        },
      },
    };

    const route = new Route('GET /foo', () => new SuccessResponse()).validate(validator as any);

    let expectedErr;

    try {
      await runRouteHandler(route);
    } catch (err) { expectedErr = err; }

    expect(expectedErr).toBeInstanceOf(BadRequestError);
    expect(expectedErr).toMatchObject({
      body: expectedErrResBody,
    });
  });

  it('exposes schema setter and getter', () => {
    const schema = {};
    const route = new Route('GET /foo', () => new SuccessResponse())
      .setSchema(schema as RouteSchema<any>);

    expect(route.schema).toBe(schema);
    // @ts-ignore
    expect(() => { route.schema = ''; })
      .toThrow(new Error('Cannot set property schema of [object Object] which has only a getter'));
    expect(route).toBeInstanceOf(Route);
  });

  it('toString() prints endpoint string version', () => {
    expect(`${new Route('GET /foo', () => new SuccessResponse())}`).toBe('GET /foo');
  });

  /*** Private ***/

  async function runRouteHandler(route: Route) {
    const { req, res, next } = bench.mock.express;
    await route.handler(req, res, next);
    return { req, res };
  }
});
