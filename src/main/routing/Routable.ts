import type express from 'express';
import { makeRoute } from '../factories/makeRoute.js';
import type { Route } from '../route/Route.js';
import type { RouteAction, RouteEndpointParam } from '../route/types.js';
import type { Router } from './Router.js';

export type UseRouteParams = [Route] | [RouteEndpointParam, RouteAction];

export abstract class Routable<I extends express.IRouter> {
  public useRoute(...args: UseRouteParams): this {
    const route = args.length === 1 ? args[0] : makeRoute(args[0], args[1]);
    this.irouter[route.method]!(route.path, route.handler);
    return this;
  }

  public useRouter(router: Router): this {
    this.irouter.use(router.path, router.irouter);
    return this;
  }

  public get irouter(): I {
    return this.irouterInstance;
  }

  protected constructor(private readonly irouterInstance: I) {}
}
