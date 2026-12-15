import typia from 'typia';
import { App } from '../app/App.js';
import { AppSchemaMaker } from '../schema/AppSchemaMaker.js';
import { makeApp, makeRouter } from '../factories/index.js';
import { HttpStatus, SuccessResponse } from '../../lib/http-meta/index.js';
import { Route } from '../route/Route.js';

describe('App Schema Routers', () => {
  let app: App, maker: AppSchemaMaker;

  beforeEach(() => {
    app = makeApp();
    maker = new AppSchemaMaker(app);
  });

  it('compiles with routers', () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /items', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());
    const router = makeRouter('/api');

    router.useRoute(route);
    app.useRouter(router);

    expect(maker.make().paths).toEqual({
      '/api/items': {
        get: {
          responses: {
            '200': {
              description: '200 OK',
            },
          },
        },
      },
    });
  });

  it('compiles with router path parameters', () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /items', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());
    const router = makeRouter('/bar/:id');

    router.useRoute(route);
    app.useRouter(router);

    expect(maker.make().paths).toEqual({
      '/bar/{id}/items': {
        get: {
          responses: {
            '200': {
              description: '200 OK',
            },
          },
        },
      },
    });
  });

  it('compiles with nested routers', () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /:id', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());
    const router = makeRouter('/api');
    const nestedRouter = makeRouter('/items');

    nestedRouter.useRoute(route);
    router.useRouter(nestedRouter);
    app.useRouter(router);

    expect(maker.make().paths).toEqual({
      '/api/items/{id}': {
        get: {
          responses: {
            '200': {
              description: '200 OK',
            },
          },
        },
      },
    });
  });
});
