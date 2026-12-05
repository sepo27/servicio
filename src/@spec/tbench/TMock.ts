import express from 'express';
import { ExpressMock, ExpressRequestMock, ExpressResponseMock, ExpressRoutableMock } from './types.js';
import { ExpressMethod } from '../../lib/express/types.js';

/**
 * Test Bench common mocks.
 */
export class TMock {
  /*** Public ***/

  public get express(): ExpressMock {
    const tmock = this;

    return {
      get req(): ExpressRequestMock {
        return {} as unknown as ExpressRequestMock;
      },

      get res(): ExpressResponseMock {
        return {
          status: jest.fn().mockReturnThis(),
          set: jest.fn().mockReturnThis(),
          send: jest.fn().mockReturnThis(),
        } as unknown as ExpressResponseMock;
      },

      get next(): express.NextFunction {
        return tmock.getMock('express.next', () => jest.fn());
      },

      getIRouter(key: string = 'express.routable'): ExpressRoutableMock {
        const mock = Object.values(ExpressMethod).reduce((acc, method) => Object.assign(acc, {
          [method]: jest.fn().mockReturnThis(),
        }), {});
        return tmock.makeStructMock(key, mock) as ExpressRoutableMock;
      },
    };
  }

  public reset() {
    this.mockCache = {};
    jest.resetAllMocks();
  }

  /*** Private ***/

  private mockCache: Record<string, jest.Mock> = {};

  private makeStructMock(key: string, struct: Record<string, jest.Mock>) {
    const self = this;
    return Object.keys(struct).reduce((acc, prop) => Object.defineProperty(acc, prop, {
      get() {
        const propKey = [key, prop].join('.');
        return self.getMock(propKey, () => struct[prop]);
      },
    }), {});
  }

  private getMock(key: string, factory: () => jest.Mock): jest.Mock {
    if (key in this.mockCache) {
      return this.mockCache[key];
    }

    const mock = factory();
    this.mockCache[key] = mock;

    return mock;
  }
}
