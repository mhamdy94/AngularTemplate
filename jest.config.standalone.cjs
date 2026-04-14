/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-preset-angular',
  testEnvironment: 'jsdom',

  // For `npm test` (running Jest directly), we need to initialize Angular's
  // testing environment exactly once per Jest worker.
  setupFilesAfterEnv: ['<rootDir>/src/setup-jest-standalone.ts'],

  testMatch: ['<rootDir>/src/**/*.spec.ts'],
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$)'],
};
