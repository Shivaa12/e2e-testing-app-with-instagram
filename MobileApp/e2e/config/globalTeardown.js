const { device } = require('detox');

module.exports = async () => {
  console.log('🧹 Cleaning up Detox E2E Test Suite...');
  
  try {
    // Terminate the app
    await device.terminateApp();
    console.log('✅ App terminated successfully');
    
    // Additional cleanup if needed
    console.log('✅ Global teardown completed');
    
  } catch (error) {
    console.error('❌ Global teardown failed:', error);
    // Don't throw error in teardown to avoid masking test failures
  }
};
