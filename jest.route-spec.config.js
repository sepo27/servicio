import baseConfig from './jest.config.js';

export default {
  ...baseConfig,
  testMatch: ['<rootDir>/dist-route-spec-test/src/main/@specs/servicio-route-spec.spec.js'],
  setupFilesAfterEnv: [...baseConfig.setupFilesAfterEnv, '<rootDir>/jest.route-spec.setup.js'],
};