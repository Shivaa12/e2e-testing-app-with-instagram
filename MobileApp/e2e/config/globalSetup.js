const { device } = require('detox');

module.exports = async () => {
  console.log('🚀 Starting Detox E2E Test Suite...');
  
  // Global setup before all tests
  try {
    // Launch app for the first time
    await device.launchApp({
      newInstance: true,
      delete: true
    });
    
    console.log('✅ App launched successfully');
    
    // Wait for app to be fully loaded
    await device.reloadReactNative();
    console.log('✅ React Native reloaded');
    
    // Additional setup if needed
    console.log('✅ Global setup completed');
    
  } catch (error) {
    console.error('❌ Global setup failed:', error);
    throw error;
  }
};
