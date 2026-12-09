import express from 'express';
import { Routable } from '../routing/Routable.js';
import { errorHandler } from './errorHandler.js';
import { logMiddleware, LogMiddlewareOpts } from '../logging/logMiddleware.js';

/**
 * Actual Servicio app implementation class.
 * "Mixedin" with express.Express to support custom logic.
 */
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

  /**
   * Use default logging middleware.
   *
   * @param opts
   */
  public useLog(opts: LogMiddlewareOpts = {}): this {
    this.irouter.use(logMiddleware(opts));
    return this;
  }
}
