module.exports = {
  rootDir: '..',
  testMatch: ['**/e2e/tests/**/*.test.js'],
  testTimeout: 120000,
  maxWorkers: 1,
  testEnvironment: 'node',
  setupFilesAfterEnv: ['../e2e/config/setup.js'],
  verbose: true
};
