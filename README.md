<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
# Contents

- [Status](#status)
- [What](#what)
- [Quick Start](#quick-start)
- [Usage](#usage)
  - [Reusable routes](#reusable-routes)
  - [Router](#router)
  - [Nested Router](#nested-router)
  - [Chainable methods](#chainable-methods)
  - [Request validation](#request-validation)
  - [Error handling](#error-handling)
  - [Logging](#logging)
  - [API Doc](#api-doc)
    - [Doc Options](#doc-options)
  - [Express wrappers](#express-wrappers)
  - [Http Meta](#http-meta)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# Status

**:warning: ACTIVE DEVELOPMENT :warning:**  
*(MINOR version bumps may be actually MAJOR)*  
**(Though already covered with tests)**

# What

**Servicio** - Backend service framework *(extension over [express](https://www.npmjs.com/package/express) atm).*

**Purpose** - For quick prototyping of web apps & services *(no bloatware)*.

**Features:**
- **lightweight** *(as express JS itself)*
- fully **modular / reusable routes & routers**
- route **actions** with **returnable responses**
- error **handling supporting `http-meta`** errors
- **logging** support
- **request validation** based on **type definitions**

# Quick Start

**Install**
```shell
pnpm install @sepo27/servicio

# Additional dev dependencies for Typescript dev runtime
pnpm install @types/express typia openapi3-ts -D
```

**Use**
```typescript
import { svc, HttpStatus, SuccessResponse } from '@sepo27/servicio';

// svc.App is a "mixin" with express.Express
const app: svc.App = svc.app();

// Express API one-to-one
app.use(...);

// Inline route usage
app.useRoute('GET /foo', () => {
  return new SuccessResponse({
    status: HttpStatus.OK,
    body: {
      ok: true,
    },
  });
});

// Express app listen logic
app.listen(3000, () => {
  console.log('=== Servicio listening on port 3000');
});
```

# Usage

## Reusable routes

```typescript
import { svc, SuccessResponse } from '@sepo27/servicio'

const app: svc.App = svc.app()

const fooRoute: svc.Route = svc.route('GET /foo', () => new SuccessResponse())

app.useRoute(fooRoute)
```

## Router

```typescript
import { svc, SuccessResponse, HttpStatus } from '@sepo27/servicio'

const app: svc.App = svc.app()

// svc.Router is a "mixin" of servicio `RouterX` & express.Router
const router: svc.Router = svc.router('/foo')

router.useRoute('GET /', () => new SuccessResponse({
  status: HttpStatus.OK,
  body: {
    items: ['foo'],
  },
}))

// Use whaever used with express Router
router.use(...)

app.useRouter(router)
```

## Nested Router

```typescript
import { svc, SuccessResponse, HttpStatus } from '@sepo27/servicio'

const app: svc.App = svc.app()

// Parent Router

const router: svc.Router = svc.router('/foo')

router.useRoute('GET /', () => new SuccessResponse({
  status: HttpStatus.OK,
  body: {
    items: ['foo'],
  },
}))

// Use whaever used with express Router
router.use(...)

// Child Router

// Mind to add `mergeParams` option to merge parent params (see note below)
const fooItemsRouter: svc.Router = svc.router('/:id/items', { mergeParams: true })

fooItemsRouter.useRoute('GET /', () => new SuccessResponse({
  status: HttpStatus.OK,
  body: {
    items: ['bar']
  },
}))

// Use whaever used with express Router
fooItemsRouter.use(...)

router.useRouter(fooItemsRouter)

app.useRouter(router)
```

*:information_source: Mind `mergeParams` option to handle params in sub-routers (see [here](https://expressjs.com/en/5x/guide/routing/#expressrouter))*  

## Chainable methods

```typescript
// Methods in svc.App / svc.Router are chaniable

app: svc.App = svc
  .app()
  .use()
  .useRoute()
  .useRouter()
  .use()

router: svc.Router = svc
  .router('/foo')
  .use()
  .useRoute()
  .useRouter()
  .use()
```

## Request validation

```typescript
import { svc, HttpStatus, SuccessResponse } from 'servicio'
import typia from 'typia';

app: svc.App

// Define route spec

interface CreateFooSpec {
  request: {
    query?: {
      debug?: boolean
    }
    
    body: {
      foo: string
      bar: 'one' | 'three'
      // ... other interface definitions
    }
  }
  
  response: {
    status: HttpStatus.CREATED
    body: {
      id: string
    }
  }
}

// Inline route request validation

app.useRoute<CreateFooSpec>('POST /foo', () => ({
  status: HttpStatus.CREATED,
  body: { id: '123' },
}), {
  validate: typia.createValidate<FooSpec['request']>()
})

// Route instancse request validation

fooRoute = svc
  .route<CreateFooSpec>('POST /foo', () => new SuccessResponse(...))
  .validate(typia.createValidation<FooSpec['request']>())

app.useRoute<CreateFooSpec>(fooRoute)
```

Huh :thinking: :question:  
Yes, looks like long-standing dream of dev came true: to generate route request validation from types along.  

**How it works**
- [typia](https://www.npmjs.com/package/typia) generates & injects stuff *(request validator function in this case)* **compile time** (from TS definitions)
  - (extra validation rules as max-len / format / etc are supported as well; checkout [here](https://typia.io/docs/validators/validate/#reusable-factories) for e.g.)
- it requires Typescript v7 though !
  - (due to enhanced compiler AST API exposed by GO compiler in TSv7)
  - (or perhaps some tooling around can hook up with `typia`; it's out of the scope of Servicio)
- then `Route` uses validator function to run against request and throws accordingly *(which bubbles up as response error)*

*:information_source: Typia requires generic type to be concrete one. Therefore not possible (as of now) to hide its call under the hood*

*:information_source: Otherwise, if messing with `typia` is too complex for the project, just pass in validator function complying to `typia.IValidation` interface (see `typia.createValidate`)*

## Error handling

[Express error handling](https://expressjs.com/en/5x/guide/error-handling/) is supported out of the box.  
Also, `HttpError` and its derivative classes can be used to quickly throw respective errors from route actions *(see `BadRequestError`, etc (re)exports from `http-meta` library)*.  
If instance of `HttpError` is thrown with optional `headers` it will be caught & handled by [express default error handler](https://expressjs.com/en/5x/guide/error-handling/#the-default-error-handler).  
*However*, body isn't handled by default.  
Use servicio default error handler instead to fully support `HttpError`s:
```typescript
const app = svc.app();

// Add routes here ...

app.useErrorHandler();
```

**:warning: `useErrorHandler()` has to be called at the end same way as any other express error handler.**

**:warning: Servicio default error handler does not pass through !  
So any error *(and in-fact other)* handler used below `useErrorHandler()` won't be called.  
(Neither will default express error handler).  
(This behavior might be changed in the future should the need come).**

## Logging

Servicio provides logging middleware
```typescript
app: svc.App

// Has to be at the top
app.useLog(opts?: svc.LogOptions)

app.useRoute()
...
```

`LogOptions`
```typescript
{
  /**
   * Provide custom logger of svc.Logger interface (or svc.LoggerFactory).
   * Attaches logger to request as `req.log` (use `svc.Request` which supports `log`).
   * (See default logger below).
   */
  logger?: svc.Logger | svc.LoggerFactory

  /**
   * Log each reqeust (success or error).
   * Uses simple request log format by default (not extensible as of now).
   */
  logRequests?: boolean
}
```

*Default* logger implementation is `Nodelog`:
- based on NodeJS `Console`
- color logs (depending on log level)
- supports per-request debugging with `?debug` query parameter

## API Doc

Usage

```typescript
import typia from 'tyipa'

app: svc.App

interface Spec {
  response: { status: 200 }
}

route = svc
  .route<Spec>('GET /foo', () => new SuccessResponse())
  .setSchema(tyipa.json.schema<Spec>())

app
  // Add route normally
  .useRoute(route)
  // Expose /doc.json and /doc endpoints to render API Doc UI
  .useDoc(opts: DocOpts = {})
```

Servicio supports rendering API Doc from Typescript types alone !  
The `App`, holding added `Route`s and `Router`s along with `Route` schemas is compiled into Open API Schema (v3.1).  
Which is then fed into OAS renderer ([RapiDoc](https://www.npmjs.com/package/rapidoc)).  
The API Doc rendering is configured with many options.

### Doc Options

```typescript
interface DocOpts {
  /**
   * URI of App Schema (OAS v3.1) endpoint.
   * (Alawys rendered by default as of now).
   * (Default: '/doc.json').
   */
  jsonDocUri?: string

  /**
   * URI (path) Of App API Doc itself.
   * (Default: '/doc')
   */
  docUri?: string

  /**
   * Page title (i.e. browser tab title; for now).
   */
  title?: string

  /**
   * Top level OAS fields.
   * (See here: https://spec.openapis.org/oas/v3.2.1.html#openapi-object).
   */
  schemaPatch?: SchemaPatch
}
```

## Express wrappers

Both `svc.app()` and `svc.router()` are factories returning "mixin" objects with `express.Express` and `express.Router` respectively.  
Implemented using Javascript `Proxy` solution.  

## Http Meta

A library *(re-exported from `servicio`)* exposing HTTP meta interfaces (HTTP method, status codes, response classes etc).  
See respective Typescript definitions.
