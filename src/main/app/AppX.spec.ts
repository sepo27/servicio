import express from 'express';
import { rapidoc } from '@rapidoc/express';
import { TBench } from '../../@spec/index.js';
import { errorHandler } from './errorHandler.js';
import { AppX } from './AppX.js';
import * as logMiddlewareModule from '../logging/logMiddleware.js';
import { AppSchemaMaker } from '../schema/AppSchemaMaker.js';
import { AppSchema } from '../schema/types.js';

jest.mock('@rapidoc/express', () => ({ rapidoc: jest.fn() }));

describe('AppX', () => {
  let bench: TBench, expressAppMock: express.Express, app: AppX;

  beforeEach(() => {
    bench = new TBench();
    expressAppMock = bench.mock.express.irouter as unknown as express.Express;
    app = new AppX(expressAppMock);
  });

  afterEach(() => {
    bench.reset();
    jest.restoreAllMocks();
  });

  it('useLog() uses logMiddleware without options and returns this', () => {
    const
      logMiddleware = () => {},
      logMiddlewareFactoryMock = jest
        .spyOn(logMiddlewareModule, 'logMiddleware')
        .mockReturnValue(logMiddleware);

    expect(app.useLog()).toBe(app);
    expect(logMiddlewareFactoryMock).toHaveBeenCalledTimes(1);
    expect(logMiddlewareFactoryMock).toHaveBeenCalledWith({});
    expect(expressAppMock.use).toHaveBeenCalledTimes(1);
    expect(expressAppMock.use).toHaveBeenCalledWith(logMiddleware);
  });

  it('useLog() uses logMiddleware with options', () => {
    const
      logMiddleware = () => {},
      logMiddlewareFactoryMock = jest
        .spyOn(logMiddlewareModule, 'logMiddleware')
        .mockReturnValue(logMiddleware),
      opts = { logger: console };

    app.useLog(opts);

    expect(logMiddlewareFactoryMock).toHaveBeenCalledTimes(1);
    expect(logMiddlewareFactoryMock).toHaveBeenCalledWith(opts);
    expect(expressAppMock.use).toHaveBeenCalledTimes(1);
    expect(expressAppMock.use).toHaveBeenCalledWith(logMiddleware);
  });

  it('useErrorHandler() registers the default error handler', () => {
    expect(app.useErrorHandler()).toBe(app);
    expect(expressAppMock.use).toHaveBeenCalledWith(errorHandler);
  });

  it('useDoc() exposes the default AppSchema via JSON endpoint', () => {
    const
      appSchemaStub: AppSchema = {
        openapi: '3.1.0',
        info: { title: 'Test API', version: '1.0.0' },
      },
      makeMock = jest.spyOn(AppSchemaMaker.prototype, 'make').mockReturnValue(appSchemaStub);

    expect(app.useDoc()).toBe(app);
    expect(makeMock).toHaveBeenCalledTimes(1);
    expect(expressAppMock.get).toHaveBeenCalledWith('/doc.json', expect.any(Function));

    const handler = (expressAppMock.get as jest.Mock).mock.calls[0][1] as express.RequestHandler;

    handler(bench.mock.express.req, bench.mock.express.res, bench.mock.express.next);
    expect(bench.mock.express.res.json).toHaveBeenCalledWith(appSchemaStub);
  });

  it('useDoc() passes the configured logger to AppSchemaMaker', () => {
    const
      appWithLog = new AppX(expressAppMock, { log: bench.mock.logger }),
      makeMock = jest.spyOn(AppSchemaMaker.prototype, 'make').mockReturnValue({} as AppSchema);

    appWithLog.useDoc();

    expect(makeMock).toHaveBeenCalledTimes(1);
    expect(makeMock.mock.contexts[0]).toMatchObject({ opts: { log: bench.mock.logger } });
  });

  it('useDoc() passes schemaPatch to AppSchemaMaker', () => {
    const
      schemaPatch = { info: { title: 'Patched API', version: '2.0.0' } },
      makeMock = jest.spyOn(AppSchemaMaker.prototype, 'make').mockReturnValue({} as AppSchema);

    app.useDoc({ schemaPatch });

    expect(makeMock).toHaveBeenCalledTimes(1);
    expect(makeMock.mock.contexts[0]).toMatchObject({ opts: { schemaPatch } });
  });

  it('useDoc() serves the API schema via RapiDoc', () => {
    const
      rapidocMiddleware = () => {},
      rapidocMock = jest.mocked(rapidoc).mockReturnValue(rapidocMiddleware);

    app.useDoc();
    expect(rapidocMock).toHaveBeenCalledWith({ specUrl: '/doc.json', uiPath: '/doc', options: { renderStyle: 'focused' } });
    expect(expressAppMock.use).toHaveBeenCalledWith(rapidocMiddleware);
  });

  it('useDoc() uses focused RapiDoc render style by default', () => {
    const rapidocMock = jest.mocked(rapidoc).mockReturnValue(() => {});

    app.useDoc();

    expect(rapidocMock).toHaveBeenCalledWith({ specUrl: '/doc.json', uiPath: '/doc', options: { renderStyle: 'focused' } });
  });

  it('useDoc() supports a custom JSON document URI', () => {
    const
      opts = { jsonDocUri: '/openapi.json' },
      rapidocMock = jest.mocked(rapidoc).mockReturnValue(() => {});

    app.useDoc(opts);

    expect(expressAppMock.get).toHaveBeenCalledWith(opts.jsonDocUri, expect.any(Function));
    expect(rapidocMock).toHaveBeenCalledWith({ specUrl: opts.jsonDocUri, uiPath: '/doc', options: { renderStyle: 'focused' } });
  });

  it('useDoc() supports a custom UI URI', () => {
    const
      opts = { docUri: '/api-doc' },
      rapidocMock = jest.mocked(rapidoc).mockReturnValue(() => {});

    app.useDoc(opts);

    expect(rapidocMock).toHaveBeenCalledWith({ specUrl: '/doc.json', uiPath: opts.docUri, options: { renderStyle: 'focused' } });
  });

  it('useDoc() supports a custom title', () => {
    const
      opts = { title: 'API Reference' },
      rapidocMock = jest.mocked(rapidoc).mockReturnValue(() => {});

    app.useDoc(opts);

    expect(rapidocMock).toHaveBeenCalledWith({ specUrl: '/doc.json', uiPath: '/doc', options: { renderStyle: 'focused' }, title: opts.title });
  });
});
