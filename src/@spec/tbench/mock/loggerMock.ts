import { MockCache } from './MockCache.js';
import { Logger } from '../../../main/logging/types.js';

export const loggerMock = (cache: MockCache): Logger => cache.mockRecord('logger', {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  log: jest.fn(),
  debug: jest.fn(),
}) as unknown as Logger;
