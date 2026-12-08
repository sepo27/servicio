import { Route } from '../route/Route.js';
import type { RouteAction, RouteEndpointParam } from '../route/types.js';

export const makeRoute = (endpoint: RouteEndpointParam, action: RouteAction): Route => new Route(endpoint, action);
