import express from 'express';
import { loggerFactory } from './loggerFactory.js';
import { ServicioRequest } from '../types.js';
import { Logger, LoggerFactory } from './types.js';
import { logRequest } from './logRequest.js';
import { isFn, isObj } from '../../lib/common/isType.js';

interface Options {
  logger?: Logger | LoggerFactory
  logRequests?: boolean
}
export { Options as LogMiddlewareOpts };

/**
 * Logging setup middleware.
 *
 * @param opts
 */
export const logMiddleware = (opts: Options = {}): express.RequestHandler => {
  return (req: ServicioRequest, res, next) => {
    req.log = makeLogger(req, opts);

    if (opts.logRequests) {
      logRequest(req, res);
    }

    next();
  };
};

/*** Private ***/

function makeLogger(req: express.Request, opts: Options): Logger {
  let logger: Logger;

  if (opts.logger && isObj(opts.logger)) {
    logger = opts.logger as Logger;
  } else if (opts.logger && isFn(opts.logger)) {
    logger = (opts.logger as LoggerFactory)(req);
  } else {
    logger = loggerFactory(req);
  }

  return logger;
}
