import baseConfig from './jest.config.js';

export default {
  ...baseConfig,
  testMatch: [
    '<rootDir>/dist.typia.spec/src/main/@specs/*.typia.spec.js',
  ],
  setupFilesAfterEnv: [...baseConfig.setupFilesAfterEnv, '<rootDir>/jest-typia-spec-setup.js'],
};
