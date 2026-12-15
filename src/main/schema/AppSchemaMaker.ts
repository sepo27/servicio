import path from 'node:path';
import { OperationObject, ResponseObject, ReferenceObject } from 'openapi3-ts/oas31';
import { inspect } from 'node:util';
import type { App } from '../app/App.js';
import { appSchemaDefaults } from './appSchemaDefaults.js';
import { AppSchema } from './types.js';
import { Route } from '../route/Route.js';
import type { Router } from '../routing/Router.js';
import { HttpStatus } from '../../lib/http-meta/index.js';
import { httpStatusText } from '../../lib/http-meta/response/httpStatus.js';
import { Logger } from '../logging/types.js';

interface Opts {
  schemaPatch?: SchemaPatch
  log?: Logger
}

export type SchemaPatch = Pick<Partial<AppSchema>, 'info'>;

export class AppSchemaMaker {
  constructor(app: App, opts: Opts = {}) {
    this.app = app;
    this.opts = opts;
  }

  public make(): AppSchema {
    for (const route of this.app.usedRoutes) {
      this.addPathRoute('/', route);
    }

    for (const router of this.app.usedRouters) {
      this.addPathRouter('/', router);
    }

    this?.opts?.log?.debug('App Schema', inspect(this.schema, { depth: null }));

    return { ...this.schema, ...this?.opts?.schemaPatch };
  }

  /*** Private ***/

  private readonly app: App;
  private readonly schema: AppSchema = { ...appSchemaDefaults };
  private readonly opts?: Opts;

  private addPathRoute(basePath: string, route: Route<any>) {
    const oasPath = path.posix.join(basePath, route.path).replace(/\/:(\w+)/g, '/{$1}');

    // Log route
    this?.opts?.log?.log('Adding path route', ` ${route.endpoint.method} ${oasPath}`);
    this?.opts?.log?.debug('Route Schema', inspect((route.schema as any), { depth: null }));

    if (!this.schema.paths) {
      this.schema.paths = {};
    }

    this.schema.paths[oasPath] = {
      ...this.schema.paths[oasPath],
      [route.method]: this.routeToOasOperation(route),
    };
  }

  private addPathRouter(basePath: string, router: Router) {
    const oasRouterPath = path.posix.join(basePath, router.path);

    for (const route of router.usedRoutes) {
      this.addPathRoute(oasRouterPath, route);
    }

    for (const nestedRouter of router.usedRouters) {
      this.addPathRouter(oasRouterPath, nestedRouter);
    }
  }

  private routeToOasOperation(route: Route<any>): OperationObject {
    const operation: OperationObject = {
      responses: this.resolveRouteResponses(route),
    };

    const tags = this.resolveRouteOperationTags(route);

    if (tags) {
      operation.tags = tags;
    }

    const parameters = this.resolveRouteParameters(route);

    if (parameters.length > 0) {
      operation.parameters = parameters;
    }

    const requestBody = this.resolveRouteRequestBody(route);

    if (requestBody) {
      operation.requestBody = requestBody;
    }

    return operation;
  }

  private resolveRouteOperationTags(route: Route): string[] | undefined {
    const tags = (route.schema as any)?.schema?.properties?.['@meta']?.properties?.tags?.const;

    return typeof tags === 'string' ? [tags] : undefined;
  }

  private resolveRouteParameters(route: Route): NonNullable<OperationObject['parameters']> {
    const routeSchemaProps = (route.schema as any).schema.properties;
    const requestSchemaProps = routeSchemaProps.request?.properties;
    const parameters: NonNullable<OperationObject['parameters']> = [];
    const parameterTypes = [
      { name: 'params', location: 'path', required: true },
      { name: 'query', location: 'query', required: false },
      { name: 'headers', location: 'header', required: false },
    ] as const;

    for (const { name: requestParamName, location, required: requiredByLocation } of parameterTypes) {
      const parameterSchema = requestSchemaProps?.[requestParamName];

      if (!parameterSchema || typeof parameterSchema !== 'object') {
        continue;
      }

      const parameterProps = (parameterSchema.properties ?? {}) as Record<string, any>;
      const requiredList = new Set<string>(
        Array.isArray(parameterSchema.required) ? parameterSchema.required : [],
      );

      for (const [name, schema] of Object.entries(parameterProps)) {
        parameters.push({
          name,
          in: location,
          required: requiredByLocation || requiredList.has(name),
          schema,
        });
      }
    }

    return parameters;
  }

  private resolveRouteRequestBody(route: Route): NonNullable<OperationObject['requestBody']> | undefined {
    const routeSchemaProps = (route.schema as any).schema.properties;
    const requestSchema = routeSchemaProps.request;
    const bodySchema = requestSchema?.properties?.body;

    if (!bodySchema || typeof bodySchema !== 'object') {
      return undefined;
    }

    this.mergeRouteComponentSchemas(route, bodySchema);

    const required = Array.isArray(requestSchema.required) && requestSchema.required.includes('body');

    return {
      required,
      content: {
        'application/json': {
          schema: bodySchema,
        },
      },
    };
  }

  private mergeRouteComponentSchemas(route: Route, bodySchema: unknown): void {
    const routeSchemas = route.schema?.components?.schemas;

    if (!routeSchemas) {
      return;
    }

    const schemaNames = new Set<string>();
    const collectSchemaRefs = (schema: unknown): void => {
      if (Array.isArray(schema)) {
        schema.forEach(collectSchemaRefs);
        return;
      }

      if (!schema || typeof schema !== 'object') {
        return;
      }

      for (const [key, value] of Object.entries(schema)) {
        if (key === '$ref' && typeof value === 'string') {
          const schemaName = value.match(/^#\/components\/schemas\/(.+)$/)?.[1];

          if (schemaName) {
            schemaNames.add(schemaName.replace(/~1/g, '/').replace(/~0/g, '~'));
          }
        } else {
          collectSchemaRefs(value);
        }
      }
    };

    collectSchemaRefs(bodySchema);

    const mergedSchemaNames = new Set<string>();

    while (schemaNames.size > 0) {
      const name = schemaNames.values().next().value as string;
      schemaNames.delete(name);

      if (mergedSchemaNames.has(name)) {
        continue;
      }

      mergedSchemaNames.add(name);

      const schema = routeSchemas[name];

      if (!schema) {
        continue;
      }

      if (!this.schema.components) {
        this.schema.components = {};
      }

      if (!this.schema.components.schemas) {
        this.schema.components.schemas = {};
      }

      if (!(name in this.schema.components.schemas)) {
        this.schema.components.schemas[name] = schema as any;
      }

      collectSchemaRefs(schema);
    }
  }

  private resolveRouteResponses(route: Route): Record<string, ResponseObject | ReferenceObject> {
    const routeSchemaProps = (route.schema as any).schema.properties;
    let responseSchemas = [];

    // Add default response

    const defaultResponseSchema = routeSchemaProps.response;

    if (!defaultResponseSchema) {
      throw new Error('Missing default route response in spec');
    }

    responseSchemas.push(defaultResponseSchema);

    // Add other responses

    if (routeSchemaProps.otherResponses && routeSchemaProps.otherResponses.prefixItems) {
      responseSchemas = responseSchemas.concat(routeSchemaProps.otherResponses.prefixItems);
    }

    // Resolve all responses

    const responseTupples = responseSchemas.map(schema => this.resolveResponse(schema, route));

    // @ts-ignore: TODO
    return responseTupples.reduce((acc, [statusCode, oasResponse]) => Object.assign(acc, {
      [statusCode]: oasResponse,
    }), {});
  }

  private resolveResponse(responseSchema: any, route: Route): [HttpStatus, ResponseObject | ReferenceObject] {
    let responseSchemaProps: any, responseRefKey: string = '';
    const routeComponentsSchemas = route.schema?.components?.schemas;

    // Resolve response schema (either direct or by ref from route components)

    if (responseSchema.$ref) {
      const responseName = responseSchema.$ref.split('/').pop().trim();
      const responseSchemaStruct: any = routeComponentsSchemas?.[responseName];

      if (!responseSchemaStruct) {
        throw new Error(`Unable to resolve response schema by $ref: '${responseName}'`);
      }

      responseSchemaProps = responseSchemaStruct.properties;
      responseRefKey = responseName;
    } else if (responseSchema.properties) {
      responseSchemaProps = responseSchema.properties;
    } else {
      console.error(responseSchema);
      // TODO: print route as string ?
      throw new Error('Unknown response schema shape (see above ^^^)');
    }

    // Define OAS response object

    const statusCode: HttpStatus = responseSchemaProps.status.const;

    const oasResponseObject: ResponseObject = {
      // Set default response description
      description: `${statusCode} ${httpStatusText(statusCode)}`,
    };

    const contentSchema = responseSchemaProps.body;

    if (contentSchema) {
      this.mergeRouteComponentSchemas(route, contentSchema);

      oasResponseObject.content = {
        'application/json': {
          schema: contentSchema,
        },
      };
    }

    // Define final OAS response (either by ref or direct object)

    let oasResponse: ResponseObject | ReferenceObject;

    if (responseRefKey) {
      const componentsResponseRefKey = this.setComponentsResponse(responseRefKey, oasResponseObject);
      oasResponse = { $ref: componentsResponseRefKey } as ReferenceObject;
    } else {
      oasResponse = oasResponseObject;
    }

    // Set custom response description

    if (responseSchema.description) {
      oasResponse.description = responseSchema.description;
    }

    return [statusCode, oasResponse];
  }

  private setComponentsResponse(responseRefKey: string, oasResponseStruct: ResponseObject): string {
    if (!this.schema.components) {
      this.schema.components = {};
    }

    if (!this.schema.components.responses) {
      this.schema.components.responses = {};
    }

    this.schema.components.responses[responseRefKey] = oasResponseStruct;

    return `#/components/responses/${responseRefKey}`;
  }
}
