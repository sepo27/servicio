import { Routable } from '../routing/Routable.js';
import express from 'express';

type AnyRecord = Record<PropertyKey, any>;

export const mixinProxy = <R extends Routable<any>, I extends express.IRouter>(routable: R, irouter: I): R & I => {
  const
    routableRecord = routable as unknown as AnyRecord,
    irouterRecord = irouter as unknown as AnyRecord;

  return new Proxy(irouterRecord, {
    get(_, prop) {
      if (prop in routableRecord) {
        const value = routableRecord[prop];

        const routableDescriptor = getPropertyDescriptor(routableRecord, prop);

        // Bind only Routable methods to Routable
        return typeof value === 'function' && routableDescriptor && 'value' in routableDescriptor
          ? value.bind(routableRecord)
          : value;
      }

      const value = irouterRecord[prop];
      return typeof value === 'function' ? value.bind(irouterRecord) : value;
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
  }) as R & I;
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
