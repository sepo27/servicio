import type express from 'express';
import { makeRoute } from '../factories/makeRoute.js';
import type { Route } from './Route.js';
import type { RouteAction, RouteEndpointParam } from '../types.js';
import type { Router } from './Router.js';

export type UseRouteParams = [Route] | [RouteEndpointParam, RouteAction];

export abstract class Routable<R extends express.IRouter> {
  public useRoute(...args: UseRouteParams) {
    const route = args.length === 1 ? args[0] : makeRoute(args[0], args[1]);
    this.irouter[route.method]!(route.path, route.handler);
  }

  public useRouter(router: Router) {
    this.irouter.use(router.path, router.irouter);
  }

  public get irouter(): R {
    return this.irouterInstance;
  }

  protected constructor(private readonly irouterInstance: R) {}
}
