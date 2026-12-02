import express from 'express';

type RouterMixin = Router & express.Router;
type AnyRecord = Record<string | symbol, any>;

export class Router {
  static create(path: string): RouterMixin {
    const expressRouter = express.Router();
    return makeRouterProxy(expressRouter, new Router(path, expressRouter));
  }

  public readonly path: string;

  private constructor(path: string, expressRouter: express.Router) {
    this.expressRouter = expressRouter;
    this.path = path;
  }

  private readonly expressRouter: express.Router;
}

/*** Private ***/

function makeRouterProxy(expressRouter: express.Router, router: Router) {
  const expressRouterRecord = expressRouter as unknown as AnyRecord;
  const routerRecord = router as unknown as AnyRecord;

  return new Proxy(expressRouter, {
    get(_, prop) {
      if (prop in routerRecord) {
        const value = routerRecord[prop];
        // Bind methods to the target instance so they have access to `this`
        if (typeof value === 'function') {
          return value.bind(routerRecord);
        }
        return value;
      }

      // Otherwise, pass through to the Express application
      const value = expressRouterRecord[prop];
      return typeof value === 'function' ? value.bind(expressRouterRecord) : value;
    },

    set(_, prop, value) {
      // If the property exists on the ServicioApp instance, set it there
      if (prop in routerRecord) {
        routerRecord[prop] = value;
        return true;
      }

      // Otherwise, pass through to the Express application
      expressRouterRecord[prop] = value;
      return true;
    },

    has(_, prop) {
      // Check both the Servicio instance and the Express application
      return prop in routerRecord || prop in expressRouterRecord;
    },
  }) as unknown as RouterMixin;
}
