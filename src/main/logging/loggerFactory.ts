import { LoggerFactory } from './types.js';
import { Nodelog, NodelogLevel } from '../../lib/nodelog/Nodelog.js';

export const loggerVerbosityScale = [NodelogLevel.DEBUG];

export const loggerFactory: LoggerFactory = req => {
  const logger = new Nodelog({
    verbosityScale: loggerVerbosityScale,
  });

  if (req.query.debug !== undefined) {
    logger.setVerbosityLevel(1);
  }

  return logger;
};
