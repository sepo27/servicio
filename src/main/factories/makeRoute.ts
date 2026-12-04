import { Route } from '../routing/Route.js';
import type { RouteAction, RouteEndpointParam } from '../types.js';

export const makeRoute = (endpoint: RouteEndpointParam, action: RouteAction): Route => new Route(endpoint, action);
