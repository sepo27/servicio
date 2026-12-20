import express from 'express';

/**
 * Common Logger interface.
 */
export interface Logger {
  info(...args: any[]): void
  warn(...args: any[]): void
  error(...args: any[]): void
  log(...args: any[]): void
  debug(...args: any[]): void
}

export type LoggerFactory = (req: express.Request) => Logger;
