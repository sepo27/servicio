import { ServicioRequest } from '../types.js';
import { IncomingHttpHeaders } from 'node:http';
import { HttpBody, HttpMethod, HttpResponse } from '../../lib/http-meta/index.js';
import { ExpressReqParamsDictionary, ExpressReqQuery } from '../../lib/express/types.js';
import typia from 'typia';
import { APP_SCHEMA_VERSION } from '../schema/types.js';

/**
 * Route specification describing Request -> Response mapping per-route.
 * Used to type route instance.
 * As well as to validate route request (requires `typia`).
 */
export interface RouteSpec {
  request?: RouteRequestSpec
  response: RouteResponseSpec
  otherResponses?: RouteResponseSpec[]
}

interface RouteRequestSpec {
  params?: ExpressReqParamsDictionary

  query?: ExpressReqQuery

  headers?: IncomingHttpHeaders

  // TODO: cookies ?

  body?: HttpBody
}

type RouteResponseSpec = HttpResponse

/**
 * Route endpoint - path + method.
 */
export interface RouteEndpoint {
  path: string
  method: HttpMethod
}

export type RouteEndpointParam = RouteEndpoint | string;

/**
 * Route action returning response of type HttpResponse.
 * HttpError's thrown are translated into respective responses.
 * (Analog of "operation" in OAS).
 */
export type RouteAction<Spec extends RouteSpec> =
  (req: ServicioRequest & Spec['request']) => Spec['response'] | Promise<Spec['response']>;

export type RouteSchema<S extends RouteSpec> = typia.IJsonSchemaUnit<typeof APP_SCHEMA_VERSION, S>;
