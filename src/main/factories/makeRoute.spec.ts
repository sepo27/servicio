import { HttpMethod, SuccessResponse } from '../../lib/http-meta/index.js';
import { Route } from '../route/Route.js';
import type { RouteAction, RouteEndpoint } from '../route/types.js';
import { makeRoute } from './makeRoute.js';

jest.mock('../route/Route.js', () => ({ Route: jest.fn() }));

describe('makeRoute()', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls the Route constructor with an endpoint object and action', () => {
    const
      endpoint: RouteEndpoint = { method: HttpMethod.GET, path: '/foo' },
      action: RouteAction<any> = () => new SuccessResponse();

    makeRoute(endpoint, action);

    expect(Route).toHaveBeenCalledTimes(1);
    expect(Route).toHaveBeenCalledWith(endpoint, action);
  });

  it('calls the Route constructor with a string endpoint and action', () => {
    const
      action: RouteAction<any> = () => new SuccessResponse(),
      endpoint = 'POST /foo';

    makeRoute(endpoint, action);

    expect(Route).toHaveBeenCalledTimes(1);
    expect(Route).toHaveBeenCalledWith(endpoint, action);
  });
});
