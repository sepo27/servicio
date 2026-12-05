import express from 'express';
import { ExpressMethod } from '../../../lib/express/types.js';

export type ExpressRequestMock = express.Request & {
  get: jest.Mock
};

export type ExpressResponseMock = express.Response & {
  status: jest.Mock
  set: jest.Mock
  send: jest.Mock
  on: jest.Mock
};

export type ExpressRoutableMock = express.IRouter & Record<ExpressMethod, jest.Mock>;
