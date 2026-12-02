import express from 'express';
import { ExpressRouterMethod } from '../../lib/express/types.js';

export type ExpressRequestMock = express.Request & {};

export type ExpressResponseMock = express.Response & {
  status: jest.Mock
  set: jest.Mock
  send: jest.Mock
};

export type ExpressRoutableMock = express.IRouter & Record<ExpressRouterMethod, jest.Mock>;

export interface ExpressMock {
  get req(): ExpressRequestMock
  get res(): ExpressResponseMock
  get next(): express.NextFunction
  get routable(): ExpressRoutableMock
}
