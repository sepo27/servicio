import type express from 'express';
import type { RouterX } from './RouterX.js';

export type Router = RouterX & express.Router;
