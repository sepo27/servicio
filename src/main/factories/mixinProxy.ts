import { Routable } from '../routing/Routable.js';
import express from 'express';

type AnyRecord = Record<PropertyKey, any>;

/**
 * Utility function to "mixin" object of Routable class with object of express.IRouter interface.
 * (Meant to be used to produce Servicio app / router "mixins" only).
 *
 * @param routable
 * @param irouter
 */
export const mixinProxy = <R extends Routable<any>, I extends express.IRouter>(routable: R, irouter: I): R & I => {
  const
    routableRecord = routable as unknown as AnyRecord,
    irouterRecord = irouter as unknown as AnyRecord;

  const proxy = new Proxy(irouterRecord, {
    get(_, prop) {
      if (prop in routableRecord) {
        const value = routableRecord[prop];

        const routableDescriptor = getPropertyDescriptor(routableRecord, prop);

        // Bind only Routable methods to the proxy
        return typeof value === 'function' && routableDescriptor && 'value' in routableDescriptor
          ? Function.prototype.bind.call(value, proxy)
          : value;
      }

      const value = irouterRecord[prop];

      // Express exposes its internal router as a callable getter; preserve its own receiver.
      if (typeof value === 'function' && prop !== 'router') {
        return Function.prototype.bind.call(value, proxy);
      }

      return value;
    },

    set(_, prop, value) {
      if (prop in routableRecord) {
        routableRecord[prop] = value;
      } else {
        irouterRecord[prop] = value;
      }

      return true;
    },

    has(_, prop) {
      return prop in routableRecord || prop in irouterRecord;
    },
  });

  return proxy as R & I;
};

/*** Private ***/

function getPropertyDescriptor(target: AnyRecord, prop: PropertyKey): PropertyDescriptor | undefined {
  let current: object | null = target;

  while (current) {
    const descriptor = Object.getOwnPropertyDescriptor(current, prop);
    if (descriptor) {
      return descriptor;
    }
    current = Object.getPrototypeOf(current);
  }

  return undefined;
}
