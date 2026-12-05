import express from 'express';
import { HttpMethod, HttpResponse } from '../lib/http-meta/index.js';
import { Logger } from './logging/types.js';

export interface ServicioRequest extends express.Request {
  log?: Logger
}

export interface RouteEndpoint {
  path: string
  method: HttpMethod
}

export type RouteEndpointParam = RouteEndpoint | string;

export type RouteAction = (req: express.Request) => HttpResponse | Promise<HttpResponse>;
