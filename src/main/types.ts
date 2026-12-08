import express from 'express';
import { Logger } from './logging/types.js';

export interface ServicioRequest extends express.Request {
  log?: Logger
}
