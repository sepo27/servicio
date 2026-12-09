import express from 'express';
import { ExpressMethod } from '../../../../lib/express/types.js';
import { TMock } from '../../../../lib/tbench/types.js';

export type ExpressRequestMock = express.Request & {
  get: TMock
};

export type ExpressResponseMock = express.Response & {
  status: TMock
  set: TMock
  send: TMock
  on: TMock
};

export type ExpressIRouterMock = express.IRouter & Record<ExpressMethod, TMock>;
