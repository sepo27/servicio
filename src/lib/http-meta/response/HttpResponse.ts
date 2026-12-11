import { HttpStatus } from './httpStatus.js';
import { HttpHeaders } from './types.js';
import { HttpBody } from '../types.js';

export interface HttpResponse {
  readonly status: HttpStatus
  readonly headers?: HttpHeaders
  readonly body?: HttpBody
}
