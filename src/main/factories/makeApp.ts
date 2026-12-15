import express from 'express';
import { AppX, AppXOpts } from '../app/AppX.js';
import type { App } from '../app/App.js';
import { mixinProxy } from './mixinProxy.js';

/**
 * App factory.
 * "Mixes-in" Servicio AppX and express.Express.
 */
export const makeApp = (opts: AppXOpts = {}): App => {
  const expressApp = express();
  return mixinProxy(new AppX(expressApp, opts), expressApp);
};
