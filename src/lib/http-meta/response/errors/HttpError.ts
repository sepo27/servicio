import { HttpResponse } from '../HttpResponse.js';
import { HttpHeaders } from '../types.js';
import { HttpErrorStatus, httpStatusText } from '../httpStatus.js';
import { HttpBody } from '../../types.js';

export interface HttpErrorOpts<B = any> {
  headers?: HttpHeaders
  body?: B
  message?: string
}

export class HttpError<B extends HttpBody = HttpBody> extends Error implements HttpResponse {
  constructor(status: HttpErrorStatus, opts: HttpErrorOpts<B> = {}) {
    super(makeMessage(status, opts));

    // Set the prototype explicitly
    Object.setPrototypeOf(this, HttpError.prototype);
    // this.name = HttpError.name; // TODO: not needed (name derived via prototype) ?

    this.status = status;
    this.headers = opts.headers;
    this.body = opts.body;
  }

  public readonly status: HttpErrorStatus;
  public readonly headers?: HttpHeaders;
  public readonly body?: B;
}

/*** Private ***/

function makeMessage(status: HttpErrorStatus, opts: HttpErrorOpts): string {
  const msg = [`[${status} ${httpStatusText(status)}]`];

  if (opts.message) {
    msg.push(`${opts.message}`);
  }

  return msg.join(' ');
}
