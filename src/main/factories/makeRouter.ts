import express from 'express';
import { RouterX } from '../routing/RouterX.js';
import type { Router } from '../routing/Router.js';
import { mixinProxy } from './mixinProxy.js';

export const makeRouter = (path: string): Router => {
  const irouter = express.Router();
  return mixinProxy(new RouterX(path, irouter), irouter);
};
