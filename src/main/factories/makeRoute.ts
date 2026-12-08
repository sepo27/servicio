import { Route } from '../route/Route.js';
import type { RouteAction, RouteEndpointParam, RouteSpec } from '../route/types.js';

/**
 * Route factory.
 * Solely exists to be exported as `svc.route()` to comply with overall interface.
 *
 * @param endpoint
 * @param action
 */
export const makeRoute = <S extends RouteSpec>(endpoint: RouteEndpointParam, action: RouteAction<S>): Route<S> =>
  new Route<S>(endpoint, action);
