import { LoggerFactory } from './types.js';
import { Nodelog, NodelogLevel } from '../../lib/nodelog/Nodelog.js';

export const loggerVerbosityScale = [NodelogLevel.DEBUG];

/**
 * Produces logger instance having request in context.
 * Useful to e.g. setup logger verbosity based on request parameters.
 *
 * @param req
 */
export const loggerFactory: LoggerFactory = req => {
  const logger = new Nodelog({
    verbosityScale: loggerVerbosityScale,
  });

  if (req.query.debug !== undefined) {
    logger.setVerbosityLevel(1);
  }

  return logger;
};
