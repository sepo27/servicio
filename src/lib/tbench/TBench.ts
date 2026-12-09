import { TMockBag } from './TMockBag.js';

/**
 * Test bench.
 */
export class TBench {
  constructor() {
    this.mock = new TMockBag();
  }

  public mock: TMockBag;

  public reset(): void {
    this.mock.reset();
  }
}
