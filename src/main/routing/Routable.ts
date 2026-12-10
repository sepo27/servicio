import type express from 'express';
import { makeRoute } from '../factories/makeRoute.js';
import type { Route } from '../route/Route.js';
import type { RouteAction, RouteEndpointParam, RouteSpec } from '../route/types.js';
import type { Router } from './Router.js';
import { TypiaValiator } from '../../lib/typia/types.js';

type UseRouteParams<S extends RouteSpec> = [Route<S>] | [RouteEndpointParam, RouteAction<S>, UseRouteOpts<S>?];

interface UseRouteOpts<S extends RouteSpec> {
  validate?: TypiaValiator<S['request']>
  schema?: any // TODO: type
}

/**
 * Encompasses re-usable routing logic utilized by Servicio app & router.
 */
export abstract class Routable<I extends express.IRouter> {
  public readonly usedRoutes: Route<any>[] = [];
  public readonly usedRouters: Router[] = [];

  public useRoute<Spec extends RouteSpec = RouteSpec>(...args: UseRouteParams<Spec>): this {
    const route = args.length === 1 ? args[0] : makeRoute(args[0], args[1]);

    if (args.length === 3 && args[2]?.validate) {
      route.validate(args[2].validate);
    }

    if (args.length === 3 && args[2]?.schema) {
      route.schema(args[2].schema);
    }

    this.irouter[route.method]!(route.path, route.handler);
    this.usedRoutes.push(route);

    return this;
  }

  public useRouter(router: Router): this {
    this.irouter.use(router.path, router.irouter);
    this.usedRouters.push(router);
    return this;
  }

  public get irouter(): I {
    return this.irouterInstance;
  }

  protected constructor(private readonly irouterInstance: I) {}
}
