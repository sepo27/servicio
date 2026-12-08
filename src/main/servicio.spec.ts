import { TBench } from '../@spec/tbench/TBench.js';
import supertest from 'supertest';
import { svc } from '../index.js';
import { BadRequestError, HttpStatus, InternalServerError, SuccessResponse } from '../lib/http-meta/index.js';
import express from 'express';
import typia from 'typia';
import type { RouteSpec } from './route/types.js';

/**
 * Integration tests for Servicio app.
 */
describe('servicio', () => {
  let bench: TBench, agent: supertest.Agent, app: svc.App;

  beforeEach(() => {
    bench = new TBench();
    app = svc.app();
    agent = supertest.agent(app);
  });

  afterEach(() => {
    bench.reset();
  });

  it('handles simple express like native route', async () => {
    app.get('/foo', (req, res) => {
      res.status(200).send();
    });

    await agent.get('/foo').expect(200);
  });

  it('handles simple inline route', async () => {
    const response = new SuccessResponse({
      status: HttpStatus.OK,
      body: {
        mary: 'Had a little lamb',
      },
    });

    app.useRoute('GET /abc', () => response);

    await agent
      .get('/abc')
      .expect(HttpStatus.OK)
      .expect(res => {
        expect(res.body).toEqual(response.body);
      });
  });

  it('handles simple route with Route class', async () => {
    const response = new SuccessResponse({
      status: HttpStatus.OK,
      body: {
        mary: 'Had a little lamb',
      },
    });
    const route = svc.route('GET /xyz', () => response);

    app.useRoute(route);

    await agent
      .get('/xyz')
      .expect(HttpStatus.OK)
      .expect(res => {
        expect(res.body).toEqual(response.body);
      });
  });

  it('handles simple route and middleware', async () => {
    const middleware: express.RequestHandler = (req, _, next) => {
      // @ts-ignore: TODO
      req.testValue = 'test';
      next();
    };

    app
      .use(middleware)
      .useRoute('GET /test', (req: express.Request) => {
        return new SuccessResponse({
          status: HttpStatus.OK,
          // @ts-ignore: TODO
          body: { value: req.testValue },
        });
      });

    await agent
      .get('/test')
      .expect(HttpStatus.OK)
      .expect(res => {
        expect(res.body).toEqual({ value: 'test' });
      });
  });

  it('handles router', async () => {
    const router = svc
      .router('/foo')
      .useRoute('GET /:id', () => new SuccessResponse());

    app.useRouter(router);

    await agent
      .get('/foo/123')
      .expect(HttpStatus.OK);
  });

  it('handles router and middleware', async () => {
    const
      middleware: express.RequestHandler = (req, _, next) => {
        // @ts-ignore: TODO
        req.testValue = 'test';
        next();
      },
      router = svc.router('/foo');

    router
      .use(middleware)
      .useRoute('GET /:id', (req: express.Request) => {
        return new SuccessResponse({
          status: HttpStatus.OK,
          // @ts-ignore: TODO
          body: { value: req.testValue },
        });
      });

    app.useRouter(router);

    await agent
      .get('/foo/123')
      .expect(HttpStatus.OK)
      .expect(res => {
        expect(res.body).toEqual({ value: 'test' });
      });
  });

  it('handles nested router', async () => {
    const router = svc.router('/bar');

    router.useRoute('GET /:id', () => new SuccessResponse());

    const
      itemsResponse = new SuccessResponse({
        status: HttpStatus.OK,
        body: { items: ['1', '2', '3'] },
      }),
      nestedRouter = svc.router('/:id/items');

    nestedRouter.useRoute('GET /', () => itemsResponse);

    router.useRouter(nestedRouter);

    app.useRouter(router);

    await agent
      .get('/bar/123/items')
      .expect(itemsResponse.status)
      .expect(res => {
        expect(res.body).toEqual(itemsResponse.body);
      });
  });

  it('handles nested router with parent middleware', async () => {
    const
      middleware: express.RequestHandler = (req, _, next) => {
        // @ts-ignore: TODO
        req.parentValue = 'parent';
        next();
      },
      router = svc.router('/bar'),
      nestedRouter = svc.router('/:id/items');

    router.use(middleware);
    nestedRouter.useRoute('GET /', (req: express.Request) => {
      return new SuccessResponse({
        status: HttpStatus.OK,
        // @ts-ignore: TODO
        body: { parentValue: req.parentValue },
      });
    });

    router.useRouter(nestedRouter);
    app.useRouter(router);

    await agent
      .get('/bar/123/items')
      .expect(HttpStatus.OK)
      .expect(res => {
        expect(res.body).toEqual({ parentValue: 'parent' });
      });
  });

  it('handles nested router with parent and child middlewares', async () => {
    const
      parentMiddleware: express.RequestHandler = (req, _, next) => {
        // @ts-ignore: TODO
        req.parentValue = 'parent';
        next();
      },
      childMiddleware: express.RequestHandler = (req, _, next) => {
        // @ts-ignore: TODO
        req.childValue = 'child';
        next();
      },
      router = svc.router('/bar'),
      nestedRouter = svc.router('/:id/items');

    router.use(parentMiddleware);

    nestedRouter.use(childMiddleware);
    nestedRouter.useRoute('GET /', (req: express.Request) => {
      return new SuccessResponse({
        status: HttpStatus.OK,
        // @ts-ignore: TODO
        body: { parentValue: req.parentValue, childValue: req.childValue },
      });
    });

    router.useRouter(nestedRouter);
    app.useRouter(router);

    await agent
      .get('/bar/123/items')
      .expect(HttpStatus.OK)
      .expect(res => {
        expect(res.body).toEqual({ parentValue: 'parent', childValue: 'child' });
      });
  });

  it('logs requests with custom logger', async () => {
    const loggerMock = bench.mock.logger;
    app
      .useLog({ logger: loggerMock, logRequests: true })
      .useRoute('GET /foo', () => new SuccessResponse());

    await agent
      .get('/foo')
      .expect(HttpStatus.OK)
      .expect(() => {
        expect(loggerMock.info).toHaveBeenCalledTimes(1);
      });
  });

  it('handles http error with status by default (w/ express default handler)', async () => {
    const error = new BadRequestError();

    app.useRoute('GET /xyz', () => {
      throw error;
    });

    await agent.get('/xyz').expect(error.status);
  });

  it('handles http error with status by error handler', async () => {
    const error = new InternalServerError();

    app.useRoute('GET /xyz', () => {
      throw error;
    });
    app.useErrorHandler();

    await agent.get('/xyz').expect(error.status);
  });

  it('handles http error with status and body by error handler', async () => {
    const
      error = new BadRequestError({
        body: { message: 'Test error occurred' },
      }),
      route = svc.route('GET /baz', () => {
        throw error;
      });

    app.useRoute(route);
    app.useErrorHandler();

    await agent
      .get('/baz')
      .expect(error.status)
      .expect(res => {
        expect(res.body).toEqual(error.body);
      });
  });

  xit('dummy test to verify typia compilation', () => {
    interface Foo {}
    expect(typia.createValidate<Foo>()).not.toBeNull();
  });

  xit('returns bad request errors when request validation fails', async () => {
    app.use(express.json());

    interface FooRouteSpec extends RouteSpec {
      request: {
        body: {
          name: string
          surnam?: string
          sex: 'male' | 'female'
        }
      }
    }

    const route = svc
      .route<FooRouteSpec>('POST /foo', () => new SuccessResponse({ status: HttpStatus.CREATED }))
      .validate(typia.createValidate<FooRouteSpec['request']>());

    app.useRoute(route);
    app.useErrorHandler();

    await agent
      .post('/foo')
      .send({})
      .expect(HttpStatus.BAD_REQUEST)
      .expect(res => {
        expect(res.body).toHaveProperty('errors');
        expect(res.body.errors).toEqual({
          'body.name': {
            path: 'body.name',
            message: 'Value "undefined" does not match expected: string',
          },
          'body.sex': {
            path: 'body.sex',
            message: 'Value "undefined" does not match expected: ("female" | "male")',
          },
        });
      });
  });

  xit('handles requests that pass route request validation', async () => {
    app.use(express.json());

    interface FooRouteSpec extends RouteSpec {
      request: {
        body: {
          name: string
          surnam?: string
          sex: 'male' | 'female'
        }
      }
    }

    const route = svc
      .route<FooRouteSpec>('POST /foo', () => new SuccessResponse({ status: HttpStatus.CREATED }))
      .validate(typia.createValidate<FooRouteSpec['request']>());

    app.useRoute(route);
    app.useErrorHandler();

    await agent
      .post('/foo')
      .send({ name: 'John', sex: 'male' })
      .expect(HttpStatus.CREATED);
  });
});
