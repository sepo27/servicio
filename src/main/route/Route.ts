import express from 'express';
import { IJsonSchemaUnit } from '@typia/interface';
import { ExpressMethod } from '../../lib/express/types.js';
import { BadRequestError, HttpMethod } from '../../lib/http-meta/index.js';
import { RouteAction, RouteEndpoint, RouteEndpointParam, RouteSpec } from './types.js';
import { TypiaValiator } from '../../lib/typia/types.js';
import { IValidation } from 'typia';
import { ServicioRequest } from '../types.js';

const
  httpMethodsList = Object.values(HttpMethod).join('|'),
  stringEndpointPattern = new RegExp(`^(${httpMethodsList})\\s(/.*)$`);

/**
 * Class to instantiate re-usable route.
 * (Along with its: endpoint, action, request validation).
 */
export class Route<Spec extends RouteSpec = RouteSpec> {
  constructor(endpoint: RouteEndpointParam, action: RouteAction<Spec>) {
    this.endpoint = typeof endpoint === 'string' ? this.parseEndpoint(endpoint) : endpoint;
    this.action = action;
  }

  /*** Public ***/

  public readonly endpoint: RouteEndpoint;
  public readonly action: RouteAction<Spec>;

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
      this.validateRequest(req);

      // Send response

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

  public validate<T extends Spec['request'] = Spec['request']>(validator: TypiaValiator<T>) {
    this.reqValidator = validator;
    return this;
  }

  public schema(schema: IJsonSchemaUnit<'3.1', Spec>): this {
    this.$schema = schema;
    return this;
  }

  public getSchema(): IJsonSchemaUnit<'3.1', Spec> {
    if (!this.$schema) {
      throw new Error(`Route schema '${this}' isn't set`);
    }
    return this.$schema;
  }

  public toString(): string {
    return [this.endpoint.method, this.endpoint.path].join(' ');
  }

  /*** Private ***/

  private requestHandler: express.RequestHandler | null = null;
  private reqValidator: TypiaValiator<Spec['request']> | null = null;
  private $schema?: IJsonSchemaUnit<'3.1', Spec>;

  private parseEndpoint(endpoint: string): RouteEndpoint {
    const match = endpoint.match(stringEndpointPattern);

    if (!match) {
      throw new Error(`Invalid route endpoint: ${endpoint}`);
    }

    const [, method, path] = match;
    return { method: method as HttpMethod, path };
  }

  private validateRequest(req: ServicioRequest) {
    if (req.body) {
      req.log?.debug('Request body', req.body);
    }

    if (this.reqValidator) {
      const validation: IValidation<Spec['request']> = this.reqValidator(req);

      if (validation.success) {
        return;
      }

      // Map to error map

      const errors = validation.errors.reduce((acc, { path: vpath, expected, value }) => {
        const path = vpath.split('$input.')[1];

        return Object.assign(acc, {
          [path]: {
            path,
            message: `Value "${value}" does not match expected: ${expected}`,
          },
        });
      }, {});

      throw new BadRequestError({ body: { errors } });
    }
  }
}
