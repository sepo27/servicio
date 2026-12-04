import express from 'express';
import { Routable } from './Routable.js';

export class RouterX extends Routable<express.Router> {
  constructor(public readonly path: string, irouter: express.Router) {
    super(irouter);
  }
}
