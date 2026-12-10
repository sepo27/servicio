import express from 'express';
import { rapidoc } from '@rapidoc/express';
import { Routable } from '../routing/Routable.js';
import { errorHandler } from './errorHandler.js';
import { logMiddleware, LogMiddlewareOpts } from '../logging/logMiddleware.js';
import { appSchema } from '../../../.sandbox/api-doc.poc/appSchema.poc.js';

interface UseDocOpts {
  validateSchema?: boolean
}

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

  public useDoc({ validateSchema }: UseDocOpts = {}): this {
    // @ts-ignore: TODO
    const schema = appSchema(this);
    this.irouter.get('/doc.json', (req, res) => res.json(schema));
    this.irouter.use(rapidoc({
      specUrl: '/doc.json',
      uiPath: '/doc',
      title: 'Servicio Sandbox API',
      head: `<div>TEST HEAD</div>`,
    }));
    return this;
  }
}
