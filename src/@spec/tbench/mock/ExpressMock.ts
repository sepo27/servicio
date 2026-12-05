import express from 'express';
import { MockCache } from './MockCache.js';
import { ExpressRequestMock, ExpressResponseMock, ExpressRoutableMock } from './types.js';
import { ExpressMethod } from '../../../lib/express/types.js';

export class ExpressMock {
  constructor(private readonly cache: MockCache) {}

  get req(): ExpressRequestMock {
    return {
      get: jest.fn().mockReturnThis(),
      protocol: 'http',
      method: 'GET',
      baseUrl: '/',
      path: '/foo',
      originalUrl: '/foo',
      query: {},
    } as unknown as ExpressRequestMock;
  }

  get res(): ExpressResponseMock {
    return {
      status: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      on: jest.fn().mockReturnThis(),

      statusCode: 200,
    } as unknown as ExpressResponseMock;
  }

  get next(): express.NextFunction {
    return this.cache.mock('express.next', () => jest.fn());
  }

  getIRouter(key: string = 'express.routable'): ExpressRoutableMock {
    const mock = Object.values(ExpressMethod).reduce((acc, method) => Object.assign(acc, {
      [method]: jest.fn().mockReturnThis(),
    }), {});
    return this.cache.mockRecord(key, mock) as ExpressRoutableMock;
  }
}
