import express from 'express';
import { Logger } from './logging/types.js';

/**
 * Wrapper over express.Request to hold Servicio specific logic.
 */
export interface ServicioRequest extends express.Request {
  log?: Logger
}
