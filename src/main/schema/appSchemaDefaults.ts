import { APP_SCHEMA_VERSION, AppSchema } from './types.js';

export const appSchemaDefaults: AppSchema = {
  openapi: `${APP_SCHEMA_VERSION}.0`,

  info: {
    title: 'API Doc',
    version: 'x.x.x',
  },
};
