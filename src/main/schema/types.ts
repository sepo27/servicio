import { OpenAPIObject } from 'openapi3-ts/oas31';

export const APP_SCHEMA_VERSION = '3.1';

export interface AppSchema extends OpenAPIObject {
  openapi: `${typeof APP_SCHEMA_VERSION}.0`
}

export interface AppSchemaValidation {
  valid: boolean
  errors?: any[] // TODO: use type from 'ajv' ?
}
