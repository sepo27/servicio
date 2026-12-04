import type express from 'express';
import type { AppX } from './AppX.js';

export type App = AppX & express.Express;
