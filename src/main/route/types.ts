import { ServicioRequest } from '../types.js';
import { IncomingHttpHeaders } from 'node:http';
import { HttpBody, HttpMethod, HttpResponse } from '../../lib/http-meta/index.js';

/**
 * Route specification describing Request -> Response mapping per-route.
 * Used to type route instance.
 * As well as to validate route request (requires `typia`).
 */
export interface RouteSpec {
  request: RouteRequestSpec
  response: RouteResponseSpec

  /*** (OAS) Meta fields ***/

  operationId?: string
  summary?: string
  description?: string
  tags?: any // TODO: ???
}

// TODO: Re-use from libs ?
interface RouteRequestSpec {
  params?: any // TODO: express.ParamsDictionary ???

  query?: any // TODO: should be express.Query ???

  headers?: IncomingHttpHeaders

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
