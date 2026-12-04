import express from 'express';
import { ExpressMethod } from '../../lib/express/types.js';

export type ExpressRequestMock = express.Request & {};

export type ExpressResponseMock = express.Response & {
  status: jest.Mock
  set: jest.Mock
  send: jest.Mock
};

export type ExpressRoutableMock = express.IRouter & Record<ExpressMethod, jest.Mock>;

export interface ExpressMock {
  get req(): ExpressRequestMock
  get res(): ExpressResponseMock
  get next(): express.NextFunction
  getRoutable(key?: string): ExpressRoutableMock
}
