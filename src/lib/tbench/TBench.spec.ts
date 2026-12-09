import { TBench } from './TBench.js';
import { TMockBag } from './TMockBag.js';

class CustomBMockBag extends TMockBag {}

class CustomTBench extends TBench {
  constructor() {
    super();
    this.mock = new CustomBMockBag();
  }
}

describe('TBench', () => {
  let bench: TBench;

  beforeEach(() => {
    bench = new TBench();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('constructor initializes the mock bag', () => {
    expect(bench.mock).toBeInstanceOf(TMockBag);
  });

  it('reset() resets the mock bag', () => {
    let resetCalls = 0;
    jest.spyOn(bench.mock, 'reset').mockImplementation(() => {
      resetCalls += 1;
    });

    bench.reset();

    expect(resetCalls).toBe(1);
  });

  it('supports a custom bench with a custom mock bag', () => {
    const customBench = new CustomTBench();

    expect(customBench.mock).toBeInstanceOf(CustomBMockBag);
  });
});
