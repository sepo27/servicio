import { HttpError, HttpErrorOpts } from './HttpError.js';
import { HttpStatus } from '../httpStatus.js';
import { HttpBody } from '../../types.js';

export class BadRequestError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.BAD_REQUEST, opts);
    Object.setPrototypeOf(this, BadRequestError.prototype);
    // this.name = BadRequestError.name; // TODO: not needed (name derived via prototype) ?
  }
}

export class UnauthorizedError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.UNAUTHORIZED, opts);
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }
}

export class PaymentRequiredError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.PAYMENT_REQUIRED, opts);
    Object.setPrototypeOf(this, PaymentRequiredError.prototype);
  }
}

export class ForbiddenError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.FORBIDDEN, opts);
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}

export class NotFoundError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.NOT_FOUND, opts);
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

export class MethodNotAllowedError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.METHOD_NOT_ALLOWED, opts);
    Object.setPrototypeOf(this, MethodNotAllowedError.prototype);
  }
}

export class NotAcceptableError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.NOT_ACCEPTABLE, opts);
    Object.setPrototypeOf(this, NotAcceptableError.prototype);
  }
}

export class ProxyAuthenticationRequiredError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.PROXY_AUTHENTICATION_REQUIRED, opts);
    Object.setPrototypeOf(this, ProxyAuthenticationRequiredError.prototype);
  }
}

export class RequestTimeoutError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.REQUEST_TIMEOUT, opts);
    Object.setPrototypeOf(this, RequestTimeoutError.prototype);
  }
}

export class ConflictError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.CONFLICT, opts);
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

export class GoneError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.GONE, opts);
    Object.setPrototypeOf(this, GoneError.prototype);
  }
}

export class LengthRequiredError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.LENGTH_REQUIRED, opts);
    Object.setPrototypeOf(this, LengthRequiredError.prototype);
  }
}

export class PreconditionFailedError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.PRECONDITION_FAILED, opts);
    Object.setPrototypeOf(this, PreconditionFailedError.prototype);
  }
}

export class ContentTooLargeError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.CONTENT_TOO_LARGE, opts);
    Object.setPrototypeOf(this, ContentTooLargeError.prototype);
  }
}

export class UriTooLongError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.URI_TOO_LONG, opts);
    Object.setPrototypeOf(this, UriTooLongError.prototype);
  }
}

export class UnsupportedMediaTypeError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.UNSUPPORTED_MEDIA_TYPE, opts);
    Object.setPrototypeOf(this, UnsupportedMediaTypeError.prototype);
  }
}

export class RangeNotSatisfiableError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.RANGE_NOT_SATISFIABLE, opts);
    Object.setPrototypeOf(this, RangeNotSatisfiableError.prototype);
  }
}

export class ExpectationFailedError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.EXPECTATION_FAILED, opts);
    Object.setPrototypeOf(this, ExpectationFailedError.prototype);
  }
}

export class ImATeapotError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.IM_A_TEAPOT, opts);
    Object.setPrototypeOf(this, ImATeapotError.prototype);
  }
}

export class MisdirectedRequestError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.MISDIRECTED_REQUEST, opts);
    Object.setPrototypeOf(this, MisdirectedRequestError.prototype);
  }
}

export class UnprocessableContentError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.UNPROCESSABLE_CONTENT, opts);
    Object.setPrototypeOf(this, UnprocessableContentError.prototype);
  }
}

export class LockedError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.LOCKED, opts);
    Object.setPrototypeOf(this, LockedError.prototype);
  }
}

export class FailedDependencyError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.FAILED_DEPENDENCY, opts);
    Object.setPrototypeOf(this, FailedDependencyError.prototype);
  }
}

export class TooEarlyError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.TOO_EARLY, opts);
    Object.setPrototypeOf(this, TooEarlyError.prototype);
  }
}

export class UpgradeRequiredError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.UPGRADE_REQUIRED, opts);
    Object.setPrototypeOf(this, UpgradeRequiredError.prototype);
  }
}

export class PreconditionRequiredError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.PRECONDITION_REQUIRED, opts);
    Object.setPrototypeOf(this, PreconditionRequiredError.prototype);
  }
}

export class TooManyRequestsError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.TOO_MANY_REQUESTS, opts);
    Object.setPrototypeOf(this, TooManyRequestsError.prototype);
  }
}

export class RequestHeaderFieldsTooLargeError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.REQUEST_HEADER_FIELDS_TOO_LARGE, opts);
    Object.setPrototypeOf(this, RequestHeaderFieldsTooLargeError.prototype);
  }
}

export class UnavailableForLegalReasonsError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.UNAVAILABLE_FOR_LEGAL_REASONS, opts);
    Object.setPrototypeOf(this, UnavailableForLegalReasonsError.prototype);
  }
}

export class InternalServerError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.INTERNAL_SERVER_ERROR, opts);
    Object.setPrototypeOf(this, InternalServerError.prototype);
  }
}

export class NotImplementedError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.NOT_IMPLEMENTED, opts);
    Object.setPrototypeOf(this, NotImplementedError.prototype);
  }
}

export class BadGatewayError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.BAD_GATEWAY, opts);
    Object.setPrototypeOf(this, BadGatewayError.prototype);
  }
}

export class ServiceUnavailableError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.SERVICE_UNAVAILABLE, opts);
    Object.setPrototypeOf(this, ServiceUnavailableError.prototype);
  }
}

export class GatewayTimeoutError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.GATEWAY_TIMEOUT, opts);
    Object.setPrototypeOf(this, GatewayTimeoutError.prototype);
  }
}

export class HttpVersionNotSupportedError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.HTTP_VERSION_NOT_SUPPORTED, opts);
    Object.setPrototypeOf(this, HttpVersionNotSupportedError.prototype);
  }
}

export class VariantAlsoNegotiatesError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.VARIANT_ALSO_NEGOTIATES, opts);
    Object.setPrototypeOf(this, VariantAlsoNegotiatesError.prototype);
  }
}

export class InsufficientStorageError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.INSUFFICIENT_STORAGE, opts);
    Object.setPrototypeOf(this, InsufficientStorageError.prototype);
  }
}

export class LoopDetectedError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.LOOP_DETECTED, opts);
    Object.setPrototypeOf(this, LoopDetectedError.prototype);
  }
}

export class NotExtendedError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.NOT_EXTENDED, opts);
    Object.setPrototypeOf(this, NotExtendedError.prototype);
  }
}

export class NetworkAuthenticationRequiredError<B extends HttpBody = HttpBody> extends HttpError<B> {
  constructor(opts: HttpErrorOpts<B> = {}) {
    super(HttpStatus.NETWORK_AUTHENTICATION_REQUIRED, opts);
    Object.setPrototypeOf(this, NetworkAuthenticationRequiredError.prototype);
  }
}
