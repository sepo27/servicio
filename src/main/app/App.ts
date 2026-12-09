import type express from 'express';
import type { AppX } from './AppX.js';

/**
 * App "mixin" with express.Express.
 * (Since express doesn't expose normal class inheritance).
 */
export type App = AppX & express.Express;
