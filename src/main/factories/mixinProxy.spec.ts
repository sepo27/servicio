import express from 'express';
import { TBench } from '../../@spec/index.js';
import { mixinProxy } from './mixinProxy.js';
import { Route } from '../routing/Route.js';
import { RouterX } from '../routing/RouterX.js';

describe('mixinProxy()', () => {
  let bench: TBench;

  beforeEach(() => {
    bench = new TBench();
  });

  afterEach(() => {
    bench.reset();
  });

  it('prioritizes routable properties and binds methods to their owning objects', () => {
    const
      irouterMock = bench.mock.express.getIRouter(),
      routable = new RouterX('/foo', irouterMock);

    irouterMock.use.mockReturnValue('bar');
    const mixin = mixinProxy(routable, irouterMock);

    expect(mixin.path).toBe(routable.path);
    expect(mixin.use()).toBe('bar');
  });

  it('binds methods from both objects to the proxy for chaining', () => {
    const
      irouterMock = bench.mock.express.getIRouter('parent'),
      childIRouterMock = bench.mock.express.getIRouter('child'),
      routable = new RouterX('/foo', irouterMock),
      childRoutable = new RouterX('/child', childIRouterMock),
      mixin = mixinProxy(routable, irouterMock),
      childMixin = mixinProxy(childRoutable, childIRouterMock),
      route = new Route('GET /', jest.fn());

    expect(mixin.use()).toBe(mixin);
    expect(mixin.useRoute(route)).toBe(mixin);
    expect(mixin.useRouter(childMixin)).toBe(mixin);
    expect(mixin.use()).toBe(mixin);
  });

  it('does not bind callable values returned by Routable getters', () => {
    const
      irouter = express.Router(),
      routable = new RouterX('/foo', irouter),
      mixin = mixinProxy(routable, irouter);

    expect(mixin.irouter).toBe(irouter);
  });

  // TODO
  // it('routes property assignments to the object that owns the property', () => {
  //   const
  //     target = { targetOnly: 'target' },
  //     mixin = { mixinOnly: 'mixin' },
  //     proxy = mixinProxy(target, mixin);
  //
  //   proxy.targetOnly = 'updated target';
  //   proxy.mixinOnly = 'updated mixin';
  //
  //   expect(target.targetOnly).toBe('updated target');
  //   expect(mixin.mixinOnly).toBe('updated mixin');
  // });

  it('checks properties on both objects', () => {
    const
      irouterMock = bench.mock.express.getIRouter(),
      routable = new RouterX('/foo', irouterMock);

    const mixin = mixinProxy(routable, irouterMock);

    expect('path' in mixin).toBeTruthy();
    expect('use' in mixin).toBeTruthy();
  });
});
