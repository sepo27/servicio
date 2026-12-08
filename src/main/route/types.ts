import { ServicioRequest } from '../types.js';
import { IncomingHttpHeaders } from 'node:http';
import { HttpBody, HttpMethod, HttpResponse } from '../../lib/http-meta/index.js';

export interface RouteSpec {
  request: RouteRequestSpec
  response: RouteResponseSpec
}

// TODO: Re-use from libs ?
interface RouteRequestSpec {
  params?: any // TODO: express.ParamsDictionary ???

  query?: any // TODO: should be express.Query ???

  headers?: IncomingHttpHeaders

  body?: HttpBody
}

type RouteResponseSpec = HttpResponse

export interface RouteEndpoint {
  path: string
  method: HttpMethod
}

export type RouteEndpointParam = RouteEndpoint | string;

export type RouteAction<Spec extends RouteSpec> =
  (req: ServicioRequest & Spec['request']) => Spec['response'] | Promise<Spec['response']>;
