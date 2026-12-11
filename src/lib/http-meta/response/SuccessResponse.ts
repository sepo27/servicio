import { HttpStatus } from './httpStatus.js';
import { HttpResponse } from './HttpResponse.js';
import { HttpBody } from '../types.js';
import { HttpHeaders } from './types.js';
import { isObj } from '../../common/isType.js';
import { HttpBody } from '../types.js';

export class SuccessResponse<S extends HttpStatus = HttpStatus.OK, B extends HttpBody = HttpBody> implements HttpResponse {
  constructor();
  constructor(status: S);
  constructor(response?: HttpResponse);

  constructor(arg?: HttpStatus | HttpResponse) {
    if (arg && typeof arg === 'number') {
      this.status = arg as S;
    } else if (arg && isObj(arg)) {
      const { status, headers, body } = arg as HttpResponse;
      this.status = status as S;
      this.headers = headers;
      this.body = body as B;
    }
  }

  public readonly status: any = HttpStatus.OK;
  public readonly headers?: HttpHeaders;
  public readonly body: B;
}
