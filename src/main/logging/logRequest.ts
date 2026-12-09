import express from 'express';
import path from 'node:path';
import { ServicioRequest } from '../types.js';

const LOG_FORMAT = `
  [{date}] {req.method} {reqPath} {res.statusCode} {res.statusMessage}
  ({reqUserAgent} | {req.ip} | {reqHttpSpec})
`;
const EMPTY_VALUE = 'null';

const customFieldMap: Record<string, (req: ServicioRequest, res: express.Response) => string | undefined> = {
  date: () => new Date().toISOString(),
  reqPath: req => path.posix.join(req.baseUrl ?? '/', req.path).replace(/\/$/, ''),
  reqUserAgent: req => req.get('User-Agent'),
  reqHttpSpec: req => `${req.protocol.toUpperCase()} ${req.httpVersion}`,
};

const fieldPattern = /\{([\w.]+)\}/g;

/**
 * Logs request upon response finish.
 * (To capture response status).
 *
 * Uses default log format.
 *
 * @param req
 * @param res
 */
export const logRequest = (req: ServicioRequest, res: express.Response) => {
  res.on('finish', () => {
    const logMessage = LOG_FORMAT
      .replace(fieldPattern, makeFieldReplacer(req, res))
      .trim()
      .replace(/\s+/g, ' ');

    if (res.statusCode >= 400) {
      req?.log?.error(logMessage);
    } else {
      req?.log?.info(logMessage);
    }
  });
};

/*** Private ***/

function makeFieldReplacer(req: ServicioRequest, res: express.Response) {
  return (_: string, field: string) => {
    let value;

    if (field.startsWith('req.')) {
      const reqField = field.replace('req.', '').trim();
      // @ts-ignore: TODO
      value = req[reqField] ?? EMPTY_VALUE;
    } else if (field.startsWith('res.')) {
      const resField = field.replace('res.', '').trim();
      // @ts-ignore: TODO
      value = res[resField] ?? EMPTY_VALUE;
    } else if (field in customFieldMap) {
      value = customFieldMap[field](req, res) ?? EMPTY_VALUE;
    } else {
      value = 'null';
    }

    return value;
  };
}
