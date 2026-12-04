import { RouterX } from './RouterX.js';
import { TBench } from '../../@spec/index.js';

describe('RouterX', () => {
  let bench: TBench;

  beforeEach(() => {
    bench = new TBench();
  });

  afterEach(() => {
    bench.reset();
  });

  it('exposes its path', () => {
    const router = new RouterX('/foo', bench.mock.express.getRoutable());
    expect(router.path).toBe('/foo');
  });
});
