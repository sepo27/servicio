import { TBench } from '../../@spec/index.js';
import supertest from 'supertest';
import { svc } from '../../index.js';
import { BadRequestError, HttpStatus, InternalServerError, SuccessResponse } from '../../lib/http-meta/index.js';
import express from 'express';
import { rapidoc } from '@rapidoc/express';
import { AppSchemaMaker } from '../schema/AppSchemaMaker.js';
import { AppSchema } from '../schema/types.js';

jest.mock('@rapidoc/express', () => ({ rapidoc: jest.fn() }));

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

  it('exposes API schema via JSON endpoint', async () => {
    const
      appSchemaStub: AppSchema = {
        openapi: '3.1.0',
        info: { title: 'Test API', version: '1.0.0' },
      },
      makeMock = jest.spyOn(AppSchemaMaker.prototype, 'make').mockReturnValue(appSchemaStub),
      rapidocMiddleware: ReturnType<typeof rapidoc> = (_req, res) => {
        res.statusCode = HttpStatus.OK;
        res.end();
      };

    jest.mocked(rapidoc).mockReturnValue(rapidocMiddleware);
    app.useDoc();

    await agent
      .get('/doc.json')
      .expect(HttpStatus.OK)
      .expect(res => expect(res.body).toEqual(appSchemaStub));

    expect(makeMock).toHaveBeenCalledTimes(1);
  });

  it('exposes API documentation UI endpoint', async () => {
    const rapidocMiddleware: ReturnType<typeof rapidoc> = (_req, res) => {
      res.statusCode = HttpStatus.OK;
      res.end();
    };

    jest.mocked(rapidoc).mockReturnValue(rapidocMiddleware);
    app.useDoc();

    await agent
      .get('/doc')
      .expect(HttpStatus.OK);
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
});
