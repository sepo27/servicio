import typia from 'typia';
import { Validator } from '@platformatic/openapi-schema-validator';
import { TBench } from '../../@spec/index.js';
import { App } from '../app/App.js';
import { AppSchemaMaker, SchemaPatch } from '../schema/AppSchemaMaker.js';
import { makeApp } from '../factories/index.js';
import { appSchemaDefaults } from '../schema/appSchemaDefaults.js';
import { HttpStatus, SuccessResponse, UnauthorizedError } from '../../lib/http-meta/index.js';
import { Route } from '../route/Route.js';
import { AppSchema } from '../schema/types.js';
import { Nodelog } from '../../lib/nodelog/Nodelog.js';

describe('App Schema', () => {
  let bench: TBench, app: App, maker: AppSchemaMaker, schemaValidator: Validator;

  beforeEach(() => {
    bench = new TBench();
    app = makeApp();

    const log = new Nodelog().setVerbosityLevel(parseInt(process.env.SPEC_V || '0', 10));
    maker = new AppSchemaMaker(app, { log });

    schemaValidator = new Validator();
  });

  afterEach(() => {
    bench.reset();
  });

  it('compiles from empty app and with default only', () => {
    expect(maker.make()).toEqual(appSchemaDefaults);
  });

  it('compiles with custom top level schema info', () => {
    const schemaPatch: SchemaPatch = {
      info: {
        title: 'Test API Doc',
        version: '1.2.3',
      },
    };

    maker = new AppSchemaMaker(app, { schemaPatch });

    expect(maker.make()).toEqual({
      ...appSchemaDefaults,
      ...schemaPatch,
    });
  });

  it('compiles with contentless response only', async () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
              },
            },
          },
        },
      },
    });
  });

  it('compiles multiple methods for the same path', async () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
      }
    }

    const getRoute = new Route<Spec>('GET /multi-method', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());
    const postRoute = new Route<Spec>('POST /multi-method', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(getRoute);
    app.useRoute(postRoute);

    await assertAppSchema({
      paths: {
        '/multi-method': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
              },
            },
          },
          post: {
            responses: {
              '200': {
                description: '200 OK',
              },
            },
          },
        },
      },
    });
  });

  it('compiles with response and its content', async () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
        body: {
          ok: boolean
        }
      }
    }

    const route = new Route<Spec>('GET /', () => ({
      status: HttpStatus.OK,
      body: { ok: true },
    })).setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: { ok: { type: 'boolean' } },
                      required: ['ok'],
                      additionalProperties: false,
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  });

  it('compiles with response and meta properties on content schema', async () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
        body: {
          /**
           * @title Status of response
           * @description Short status on whether resource is okay
           */
          ok: boolean
        }
      }
    }

    const route = new Route<Spec>('GET /', () => ({
      status: HttpStatus.OK,
      body: { ok: true },
    })).setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        ok: {
                          type: 'boolean',
                          title: 'Status of response',
                          description: 'Short status on whether resource is okay',
                        },
                      },
                      required: ['ok'],
                      additionalProperties: false,
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  });

  it('compiles with custom response description', async () => {
    interface Spec {
      /**
       * @description Custom test description
       */
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: {
              '200': {
                description: 'Custom test description',
              },
            },
          },
        },
      },
    });
  });

  it('compiles with referenced response', async () => {
    interface FooResponse {
      status: HttpStatus.CREATED
      body: { id: string }
    }

    interface Spec {
      response: FooResponse
    }

    const route = new Route<Spec>('GET /', () => ({
      status: HttpStatus.CREATED,
      body: { id: '123' },
    })).setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: { '201': { '$ref': '#/components/responses/FooResponse' } },
          },
        },
      },
      components: {
        responses: {
          FooResponse: {
            description: '201 Created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { id: { type: 'string' } },
                  required: ['id'],
                  additionalProperties: false,
                },
              },
            },
          },
        },
      },
    });
  });

  it('compiles with response referencing body type', async () => {
    interface ResourceType {
      foo: string
    }

    interface Spec {
      response: {
        status: HttpStatus.OK
        body: ResourceType
      }
    }

    const route = new Route<Spec>('GET /', () => ({
      status: HttpStatus.OK,
      body: { foo: 'bar' },
    })).setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
                content: {
                  'application/json': {
                    schema: { $ref: '#/components/schemas/ResourceType' },
                  },
                },
              },
            },
          },
        },
      },
      components: {
        schemas: {
          ResourceType: {
            type: 'object',
            properties: { foo: { type: 'string' } },
            required: ['foo'],
            additionalProperties: false,
          },
        },
      },
    });
  });

  it('compiles with referenced response and custom description', async () => {
    interface BarResponse {
      status: HttpStatus.CREATED
    }

    interface Spec {
      /**
       * Custom Test Description #2
       */
      response: BarResponse
    }

    const route = new Route<Spec>('GET /', () => ({
      status: HttpStatus.CREATED,
      body: { id: '123' },
    })).setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: { '201': {
              description: 'Custom Test Description #2',
              '$ref': '#/components/responses/BarResponse' },
            },
          },
        },
      },
      components: {
        responses: {
          BarResponse: {
            description: '201 Created',
          },
        },
      },
    });
  });

  it('compiles with other inline responses', async () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
      }

      otherResponses: [
        {
          status: HttpStatus.BAD_REQUEST
        },
      ]
    }

    const route = new Route<Spec>('GET /', () => ({
      status: HttpStatus.OK,
    })).setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
              },
              '400': {
                description: '400 Bad Request',
              },
            },
          },
        },
      },
    });
  });

  it('compiles with other inline responses referencing types', async () => {
    interface UnauthorizedResponse {
      status: HttpStatus.UNAUTHORIZED
    }

    interface Spec {
      response: {
        status: HttpStatus.OK
      }

      otherResponses: [
        UnauthorizedResponse
      ]
    }

    const route = new Route<Spec>('GET /', () => ({
      status: HttpStatus.OK,
    })).setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
              },
              [`${HttpStatus.UNAUTHORIZED}`]: {
                // description: '400 Bad Request', // TODO: default description should not overwrite potential one from ref ?
                $ref: '#/components/responses/UnauthorizedResponse-o1',
              },
            },
          },
        },
      },
      components: {
        responses: { 'UnauthorizedResponse-o1': { description: '401 Unauthorized' } },
      },
    });
  });

  // TODO: needs special handling of XHttpError types ?
  xit('compiles with other inline responses referencing HttpResponse', async () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
      }

      otherResponses: [
        UnauthorizedError
      ]
    }

    const route = new Route<Spec>('GET /', () => ({
      status: HttpStatus.OK,
    })).setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
              },
              [`${HttpStatus.UNAUTHORIZED}`]: {
                description: '400 Bad Request',
              },
            },
          },
        },
      },
    });
  });

  /*** Private ***/

  async function assertAppSchema(expectedSchema: Partial<AppSchema>) {
    const actualSchema = maker.make();

    // Assert expected schema structure

    expect(actualSchema).toEqual({
      ...appSchemaDefaults,
      ...expectedSchema,
    });

    // Assert schema is valid

    const validationRes = await schemaValidator.validate(actualSchema);
    expect(validationRes).toEqual({ valid: true });
  }
});
