import { TMockCache } from '../../../../lib/tbench/TMockCache.js';
import { ExpressIRouterMock, ExpressRequestMock, ExpressResponseMock } from './types.js';
import { TMock } from '../../../../lib/tbench/types.js';
import { ExpressMethod } from '../../../../lib/express/types.js';

export class ExpressMock {
  constructor(private readonly cache: TMockCache) {}

  get req(): ExpressRequestMock {
    return this.cache.mockRecord('express.req', {
      get: jest.fn().mockReturnThis(),
      protocol: 'http',
      method: 'GET',
      baseUrl: '/',
      path: '/foo',
      originalUrl: '/foo',
      query: {},
    }) as unknown as ExpressRequestMock;
  }

  get res(): ExpressResponseMock {
    return this.cache.mockRecord('express.res', {
      status: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      on: jest.fn().mockReturnThis(),

      statusCode: 200,
    }) as unknown as ExpressResponseMock;
  }

  get next(): TMock {
    return this.cache.mock('express.next', () => jest.fn());
  }

  get irouter(): ExpressIRouterMock {
    const mock = Object.values(ExpressMethod).reduce((acc, method) => Object.assign(acc, {
      [method]: jest.fn().mockReturnThis(),
    }), {});
    return this.cache.mockRecord('irouter', mock) as ExpressIRouterMock;
  }
}
