import express from 'express';
import { rapidoc } from '@rapidoc/express';
import { Routable } from '../routing/Routable.js';
import { errorHandler } from './errorHandler.js';
import { logMiddleware, LogMiddlewareOpts } from '../logging/logMiddleware.js';
import type { Logger } from '../logging/types.js';
import { AppSchemaMaker, type SchemaPatch } from '../schema/AppSchemaMaker.js';
import { App } from './App.js';

export interface Opts {
  log?: Logger
}
export { Opts as AppXOpts };

interface DocOpts {
  jsonDocUri?: string
  docUri?: string
  title?: string
  schemaPatch?: SchemaPatch
}

/**
 * Actual Servicio app implementation class.
 * "Mixedin" with express.Express to support custom logic.
 */
export class AppX extends Routable<express.Express> {
  constructor(expressApp: express.Express, private readonly opts: Opts = {}) {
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

  /**
   * Expose app API as OpenAPI Schema (v3.1).
   * Render API doc interactive UI (using RapiDoc).
   * Configurable with many options (see options).
   *
   * @param opts
   */
  public useDoc(opts: DocOpts = {}): this {
    const jsonDocUri = opts.jsonDocUri ?? '/doc.json';
    const docUri = opts.docUri ?? '/doc';
    const appSchema = new AppSchemaMaker(this as unknown as App, { log: this.opts.log, schemaPatch: opts.schemaPatch }).make();

    this.irouter.get(jsonDocUri, (req, res) => res.json(appSchema));

    this.irouter.use(rapidoc({
      specUrl: jsonDocUri,
      uiPath: docUri,
      options: { renderStyle: 'focused' },
      ...(opts.title === undefined ? {} : { title: opts.title }),
    }));

    return this;
  }
}
