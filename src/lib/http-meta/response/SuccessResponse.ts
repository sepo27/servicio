import { DefaultHttpResponseBody, HttpHeaders } from './types.js';
import { HttpStatus } from './httpStatus.js';
import { HttpResponse } from './HttpResponse.js';
import { isObj } from '../../common/isType.js';

type Params<B = DefaultHttpResponseBody, S extends HttpStatus = HttpStatus> =
  [] | [S] | [HttpResponse<B> & { status: S }];

const DEFAULT_STATUS = HttpStatus.OK;

export class SuccessResponse<B = DefaultHttpResponseBody, S extends HttpStatus = HttpStatus> implements HttpResponse<B> {
  constructor(...args: Params<B, S>) {
    const { status, headers, body } = extractArgs(args);
    this.status = status as S;
    this.headers = headers;
    this.body = body;
  }

  public readonly status: S = HttpStatus.OK as S;
  public readonly headers?: HttpHeaders;
  public readonly body?: B;
}

/*** Private ***/

function extractArgs<B>(args: Params<B>) {
  let status: HttpStatus, headers, body;

  if (args.length === 0) {
    status = DEFAULT_STATUS;
  } else if (args.length === 1 && Number.isInteger(args[0])) {
    status = args[0] as HttpStatus;
  } else if (args.length === 1 && isObj(args[0])) {
    ({ status, headers, body } = args[0] as HttpResponse<B>);
  } else {
    throw new Error(`Invalid '${SuccessResponse.name}' args`);
  }

  return { status, headers, body };
}
