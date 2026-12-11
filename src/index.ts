import { makeApp, makeRoute, makeRouter } from './main/factories/index.js';
import type { App as AppType } from './main/app/App.js';
import { Route as RouteClass } from './main/route/Route.js';
import { RouteSpec as RouteSpecType } from './main/route/types.js';
import type { Router as RouterType } from './main/routing/Router.js';
import { ServicioRequest } from './main/types.js';
import { Logger as LoggerInterface, LoggerFactory as LoggerFactoryInterface } from './main/logging/types.js';
import { LogMiddlewareOpts } from './main/logging/logMiddleware.js';

export namespace svc {
  // Logic
  export const app = makeApp;
  export const route = makeRoute;
  export const Route = RouteClass;
  export const router = makeRouter;

  // Types
  export type App = AppType;
  export type Route<S extends RouteSpec = RouteSpec> = RouteClass<S>;
  export type RouteSpec = RouteSpecType;
  export type Router = RouterType;
  export type Request = ServicioRequest;
  export type Logger = LoggerInterface;
  export type LoggerFactory = LoggerFactoryInterface;
  export type LogOptions = LogMiddlewareOpts;
}

// Export http-meta
export * from './lib/http-meta/index.js';
