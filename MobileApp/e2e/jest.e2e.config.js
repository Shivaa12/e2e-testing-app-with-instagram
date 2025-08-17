module.exports = {
  rootDir: '..',
  testMatch: ['**/e2e/tests/**/*.test.js'],
  testPathIgnorePatterns: [
    '<rootDir>/src/**',
    '<rootDir>/backend/**',
    '<rootDir>/__tests__/**',
    '<rootDir>/node_modules/**',
    '<rootDir>/**/*.test.tsx',
    '<rootDir>/**/*.test.ts',
    '<rootDir>/**/*.test.jsx'
  ],
  testTimeout: 120000,
  maxWorkers: 1,
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/e2e/config/setup.js'],
  verbose: true,
  testRunner: 'jest-circus/runner',
  modulePathIgnorePatterns: [
    '<rootDir>/src/',
    '<rootDir>/backend/',
    '<rootDir>/__tests__/'
  ]
};
