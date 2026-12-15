export type ExpressPathParams = string | RegExp | Array<string | RegExp>;

export enum ExpressMethod {
  // ACL = 'acl',
  // BIND = 'bind',
  // CHECKOUT = 'checkout',
  USE = 'use',
  CONNECT = 'connect',
  COPY = 'copy',
  DELETE = 'delete',
  GET = 'get',
  HEAD = 'head',
  LINK = 'link',
  LOCK = 'lock',
  // M_SEARCH = 'm-search',
  // MERGE = 'merge',
  // MKACTIVITY = 'mkactivity',
  // MKCALENDAR = 'mkcalendar',
  MKCOL = 'mkcol',
  MOVE = 'move',
  NOTIFY = 'notify',
  OPTIONS = 'options',
  PATCH = 'patch',
  POST = 'post',
  PROPFIND = 'propfind',
  PROPPATCH = 'proppatch',
  PURGE = 'purge',
  PUT = 'put',
  QUERY = 'query',
  // REBIND = 'rebind',
  REPORT = 'report',
  SEARCH = 'search',
  // SOURCE = 'source',
  SUBSCRIBE = 'subscribe',
  TRACE = 'trace',
  // UNBIND = 'unbind',
  UNLINK = 'unlink',
  UNLOCK = 'unlock',
  UNSUBSCRIBE = 'unsubscribe',
}

export interface ExpressReqParamsDictionary {
  [key: string]: string | string[]
  [key: number]: string
}

export interface ExpressReqQuery {
  [key: string]: undefined | string | ExpressReqQuery | (string | ExpressReqQuery)[]
}
