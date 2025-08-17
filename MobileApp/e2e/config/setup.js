// Global timeout configuration
jest.setTimeout(120000);

// Detox E2E test setup with failure-only screenshots
const TestHelpers = require('../utils/testHelpers');

// Global error handler for unhandled promise rejections
process.on('unhandledRejection', async (reason, promise) => {
  console.error('🚨 Unhandled Rejection at:', promise, 'reason:', reason);
  
  try {
    await TestHelpers.takeFailureScreenshot(
      'unhandled-rejection',
      new Error(reason),
      'global-error'
    );
  } catch (screenshotError) {
    console.error('❌ Failed to take error screenshot:', screenshotError);
  }
});

// Detox test environment setup
beforeAll(async () => {
  console.log('🚀 Detox E2E Test Setup: Environment initialized');
});

// Global afterEach hook for automatic failure screenshots ONLY
afterEach(async () => {
  // Only take screenshot if test failed
  if (expect.getState().testFailed) {
    const testName = expect.getState().currentTestName || 'unknown-test';
    const error = expect.getState().testError || new Error('Test failed');
    
    try {
      await TestHelpers.takeFailureScreenshot(testName, error);
    } catch (screenshotError) {
      console.error('❌ Failed to take failure screenshot:', screenshotError);
    }
  }
});

// Global afterAll hook for cleanup
afterAll(async () => {
  console.log('🏁 Detox E2E Test Setup: Tests completed');
});

console.log('✅ Detox E2E Test Setup: Environment initialized with failure-only screenshots');
