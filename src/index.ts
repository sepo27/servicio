import { makeApp } from './main/factories/makeApp.js';
import { makeRoute } from './main/factories/makeRoute.js';
import { makeRouter } from './main/factories/makeRouter.js';
import type { App as AppType } from './main/app/App.js';
import { Route as RouteClass } from './main/routing/Route.js';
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
  export type Route = RouteClass;
  export type Router = RouterType;
  export type Request = ServicioRequest;
  export type Logger = LoggerInterface;
  export type LoggerFactory = LoggerFactoryInterface;
  export type LogOptions = LogMiddlewareOpts;
}

export * from './lib/http-meta/index.js';
