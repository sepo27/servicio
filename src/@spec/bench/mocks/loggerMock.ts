import { Logger } from '../../../main/logging/types.js';
import { TMock } from '../../../lib/tbench/types.js';
import { TMockCache } from '../../../lib/tbench/TMockCache.js';

export type LoggerMock = Record<keyof Logger, TMock>;

export const loggerMock = (cache: TMockCache): LoggerMock => cache.mockRecord('logger', {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  log: jest.fn(),
  debug: jest.fn(),
}) as LoggerMock;
