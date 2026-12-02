import express from 'express';
import { RouteEndpoint, RouteEndpointStruct, RouteHandler } from './types.js';
import { isObj } from '../lib/common/isType.js';
import { HttpMethod, HttpResponse } from '../lib/http-meta/index.js';

const
  httpMethodsList = Object.values(HttpMethod).join('|'),
  stringEndpointPattern = new RegExp(`^(${httpMethodsList})\\s(/.*)$`);

export class Route {
  constructor(endpoint: RouteEndpoint, handler: RouteHandler) {
    this.endpoint = this.parseEndpoint(endpoint);
    this.handler = handler;
  }

  /*** Public ***/

  public readonly endpoint: RouteEndpointStruct;
  public readonly handler: RouteHandler;

  /**
   * Wraps router handler with express request handler.
   * Not meant to be used by consumer.
   * "Service" method only.
   */
  getRequestHandler(): express.RequestHandler {
    if (this.requestHandler) {
      return this.requestHandler;
    }

    this.requestHandler = async (req: express.Request, res: express.Response) => {
      const
        handlerRes: HttpResponse = await this.handler(req),
        sendArgs = [];

      if (handlerRes.headers) {
        res.set(handlerRes.headers);
      }

      if (handlerRes.body) {
        sendArgs.push(handlerRes.body);
      }

      res.status(handlerRes.status).send(...sendArgs);
    };

    return this.requestHandler;
  }

  /*** Private ***/

  private requestHandler: express.RequestHandler | null = null;

  private parseEndpoint(endpoint: RouteEndpoint): RouteEndpointStruct {
    if (isObj(endpoint)) {
      return endpoint as RouteEndpointStruct;
    }

    const match = (endpoint as string).match(stringEndpointPattern);

    if (match) {
      const [, method, path] = match;
      return { method: method as HttpMethod, path };
    }

    throw new Error(`Invalid route endpoint: ${endpoint}`);
  }
}
