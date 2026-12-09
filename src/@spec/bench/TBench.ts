import { TBench as LibTBench } from '../../lib/tbench/TBench.js';
import { TMockBag } from './TMockBag.js';

export class TBench extends LibTBench {
  constructor() {
    super();
    this.mock = new TMockBag();
  }

  public mock: TMockBag;
}
