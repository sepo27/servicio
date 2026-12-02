import { TMock } from './TMock.js';

export class TBench {
  constructor() {
    this.mock = new TMock();
  }

  public readonly mock: TMock;

  public reset() { this.mock.reset(); }
}
