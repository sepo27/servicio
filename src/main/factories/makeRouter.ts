import express from 'express';
import { RouterX } from '../routing/RouterX.js';
import type { Router } from '../routing/Router.js';
import { mixinProxy } from './mixinProxy.js';

/**
 * Router factory.
 * "Mixes-in" Servicio Router implementation with express.IRouter.
 *
 * @param path
 * @param options
 */
export const makeRouter = (path: string, options?: express.RouterOptions): Router => {
  const irouter = express.Router(options);
  return mixinProxy(new RouterX(path, irouter), irouter);
};
