import express from 'express';
import { Routable } from '../routing/Routable.js';
import { errorHandler } from './errorHandler.js';

export class AppX extends Routable<express.Express> {
  constructor(expressApp: express.Express) {
    super(expressApp);
  }

  /**
   * Use default Servicio error handler.
   */
  public useErrorHandler(): this {
    this.irouter.use(errorHandler);
    return this;
  }
}
