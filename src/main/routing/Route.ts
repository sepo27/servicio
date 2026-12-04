import express from 'express';
import { ExpressMethod } from '../../lib/express/types.js';
import { HttpMethod } from '../../lib/http-meta/index.js';
import { RouteAction, RouteEndpoint, RouteEndpointParam } from '../types.js';

const
  httpMethodsList = Object.values(HttpMethod).join('|'),
  stringEndpointPattern = new RegExp(`^(${httpMethodsList})\\s(/.*)$`);

export class Route {
  constructor(endpoint: RouteEndpointParam, action: RouteAction) {
    this.endpoint = typeof endpoint === 'string' ? this.parseEndpoint(endpoint) : endpoint;
    this.action = action;
  }

  public readonly endpoint: RouteEndpoint;
  public readonly action: RouteAction;

  get path(): string {
    return this.endpoint.path;
  }

  get method(): ExpressMethod {
    return this.endpoint.method.toLowerCase() as ExpressMethod;
  }

  get handler(): express.RequestHandler {
    if (this.requestHandler) {
      return this.requestHandler;
    }

    this.requestHandler = async (req, res) => {
      const response = await this.action(req);

      if (response.headers) {
        res.set(response.headers);
      }

      res.status(response.status);

      if (response.body === undefined) {
        res.send();
      } else {
        res.send(response.body);
      }
    };

    return this.requestHandler;
  }

  private requestHandler: express.RequestHandler | null = null;

  private parseEndpoint(endpoint: string): RouteEndpoint {
    const match = endpoint.match(stringEndpointPattern);

    if (!match) {
      throw new Error(`Invalid route endpoint: ${endpoint}`);
    }

    const [, method, path] = match;
    return { method: method as HttpMethod, path };
  }
}
