import typia from 'typia';
import { Validator } from '@platformatic/openapi-schema-validator';
import { TBench } from '../../@spec/index.js';
import { App } from '../app/App.js';
import { AppSchemaMaker } from '../schema/AppSchemaMaker.js';
import { makeApp } from '../factories/index.js';
import { appSchemaDefaults } from '../schema/appSchemaDefaults.js';
import { HttpStatus, SuccessResponse } from '../../lib/http-meta/index.js';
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

  it('compiles request path parameters', async () => {
    interface Spec {
      request: {
        params: {
          id: string
        }
      }
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /:id', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/{id}': {
          get: {
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string' },
              },
            ],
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

  it('compiles with path parameters', async () => {
    interface Spec {
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /foo/:id', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/foo/{id}': {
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

  it('compiles request query parameters', async () => {
    interface Spec {
      request: {
        query: {
          search: string
          page?: string
        }
      }
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /search', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/search': {
          get: {
            parameters: [
              {
                name: 'search',
                in: 'query',
                required: true,
                schema: { type: 'string' },
              },
              {
                name: 'page',
                in: 'query',
                required: false,
                schema: { type: 'string' },
              },
            ],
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

  it('compiles request header parameters', async () => {
    interface Spec {
      request: {
        headers: {
          'x-api-key': string
          'x-trace-id'?: string
        }
      }
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /headers', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/headers': {
          get: {
            parameters: [
              {
                name: 'x-api-key',
                in: 'header',
                required: true,
                schema: { type: 'string' },
              },
              {
                name: 'x-trace-id',
                in: 'header',
                required: false,
                schema: { type: 'string' },
              },
            ],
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

  it('compiles request parameter meta fields', async () => {
    interface Spec {
      request: {
        params: {
          /**
           * @title Resource ID
           * @description Resource Identification
           */
          id: string
        }
        query: {
          /**
           * Search query to filter list of resource
           * @title Search query
           */
          search: string
        }
        headers: {
          /**
           * @title Custom header
           * @description Denotes x-foo-bar feature
           */
          'x-foo-bar': string
        }
      }
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /:id', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/{id}': {
          get: {
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: {
                  type: 'string',
                  title: 'Resource ID',
                  description: 'Resource Identification',
                },
              },
              {
                name: 'search',
                in: 'query',
                required: true,
                schema: {
                  type: 'string',
                  title: 'Search query',
                  description: 'Search query to filter list of resource',
                },
              },
              {
                name: 'x-foo-bar',
                in: 'header',
                required: true,
                schema: {
                  type: 'string',
                  title: 'Custom header',
                  description: 'Denotes x-foo-bar feature',
                },
              },
            ],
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

  it('compiles request body', async () => {
    interface Spec {
      request: {
        body: {
          name: string
          age?: number
          sex: 'male' | 'female'
        }
      }
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('POST /users', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/users': {
          post: {
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      name: { type: 'string' },
                      age: { type: 'number' },
                      sex: {
                        oneOf: [{ const: 'female' }, { const: 'male' }],
                      },
                    },
                    required: ['name', 'sex'],
                    additionalProperties: false,
                  },
                },
              },
            },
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

  it('compiles request body meta fields', async () => {
    interface Spec {
      request: {
        /**
         * @title User request
         * @description Details for creating a user
         */
        body: {
          name: string
        }
      }
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('POST /users', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/users': {
          post: {
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      name: { type: 'string' },
                    },
                    required: ['name'],
                    additionalProperties: false,
                    title: 'User request',
                    description: 'Details for creating a user',
                  },
                },
              },
            },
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

  it('compiles optional request body', async () => {
    interface Spec {
      request: {
        body?: {
          note: string
        }
      }
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('POST /optional-body', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/optional-body': {
          post: {
            requestBody: {
              required: false,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      note: { type: 'string' },
                    },
                    required: ['note'],
                    additionalProperties: false,
                  },
                },
              },
            },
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

  it('compiles request body with a reused type', async () => {
    interface ReqBody {
      name: string
      surname?: string
      sex: 'male' | 'female'
    }

    interface Spec {
      request: {
        body: ReqBody
      }
      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('POST /reused-body', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/reused-body': {
          post: {
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ReqBody' },
                },
              },
            },
            responses: {
              '200': {
                description: '200 OK',
              },
            },
          },
        },
      },
      components: {
        schemas: {
          ReqBody: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              surname: { type: 'string' },
              sex: {
                oneOf: [{ const: 'female' }, { const: 'male' }],
              },
            },
            required: ['name', 'sex'],
            additionalProperties: false,
          },
        },
      },
    });
  });

  it('compiles with route operation inline tags', async () => {
    interface Spec {
      '@meta': {
        tags: 'FooTag'
      }

      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /foo', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/foo': {
          get: {
            tags: ['FooTag'],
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

  // TODO: how to provide route (operation) level meta fields ?
  xit('compiles route level meta fields', async () => {
    /**
     * @operationId getAlphabet
     * @summary Retrieve alphabet
     * @description Retrieve full alphabet set
     */
    interface Spec {
      // '@meta': { // TODO: ???
      //
      // }

      response: {
        status: HttpStatus.OK
      }
    }

    const route = new Route<Spec>('GET /abc', () => new SuccessResponse())
      .setSchema(typia.json.schema<Spec>());

    app.useRoute(route);

    await assertAppSchema({
      paths: {
        '/foo': {
          get: {
            operationId: 'getAlphabet',
            summary: 'Retrieve alphabet',
            description: 'Retrieve full alphabet set',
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

  /*** Private ***/

  async function assertAppSchema(expectedSchema: Partial<AppSchema>) {
    const actualSchema = maker.make();

    expect(actualSchema).toEqual({
      ...appSchemaDefaults,
      ...expectedSchema,
    });

    const validationRes = await schemaValidator.validate(actualSchema);
    expect(validationRes).toEqual({ valid: true });
  }
});
