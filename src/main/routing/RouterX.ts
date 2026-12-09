import express from 'express';
import { Routable } from './Routable.js';

/**
 * Actual Servicio router implementation class.
 * "Mixedin" with express.IRouter to support custom logic.
 */
export class RouterX extends Routable<express.Router> {
  constructor(public readonly path: string, irouter: express.Router) {
    super(irouter);
  }
}
