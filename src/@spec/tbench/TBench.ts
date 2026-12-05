import { TMock } from './mock/TMock.js';

/**
 * Test Bench.
 * Holds reusable: mocks, assertions, tests, etc.
 */
export class TBench {
  constructor() {
    this.mock = new TMock();
  }

  public readonly mock: TMock;

  public reset() { this.mock.reset(); }
}
