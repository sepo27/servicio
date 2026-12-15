import { TBench } from '../../@spec/index.js';
import supertest from 'supertest';
import { svc } from '../../index.js';
import { HttpStatus, SuccessResponse } from '../../lib/http-meta/index.js';
import express from 'express';
import typia from 'typia';
import type { RouteSpec } from '../route/types.js';

/**
 * Integration tests for Servicio app.
 */
describe('servicio', () => {
  let bench: TBench, agent: supertest.Agent, app: svc.App;

  beforeEach(() => {
    bench = new TBench();
    app = svc.app().use(express.json());
    agent = supertest.agent(app);
  });

  afterEach(() => {
    bench.reset();
  });

  it('returns bad request errors when request validation fails', async () => {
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

  it('handles requests that pass route request validation', async () => {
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
