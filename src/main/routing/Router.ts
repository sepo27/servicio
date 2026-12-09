import type express from 'express';
import type { RouterX } from './RouterX.js';

/**
 * Servicio router "mixin" with express.Router.
 * (Since express doesn't expose normal class inheritance).
 */
export type Router = RouterX & express.Router;
