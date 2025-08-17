# Detox E2E Testing Guide

## Overview

This guide covers the Detox E2E testing setup with automatic failure screenshot capture. All testing is handled exclusively by the Detox framework. The Instagram feed UI has been cleaned to show only front-end elements without backend information.

## Key Features

### 🧹 Clean Instagram UI
- **Front-end only display**: Removed backend information like post counts and auto-scroll status
- **Clean header**: Only shows "📸 Instagram Feed" title without additional metadata
- **Preserved functionality**: All Instagram-like UI elements remain intact (user handles, locations, icons, etc.)
- **Enhanced user experience**: Focus on content rather than technical details

### 🎯 Detox-Only Testing
- **Exclusive Detox framework**: All tests use Detox E2E testing framework
- **Automatic failure screenshots**: Screenshots are automatically taken only when tests fail
- **No manual screenshots**: Passing tests do not generate screenshots
- **Failure context**: Screenshots include error details and screen state information

### 🔍 Error Reporting
- **Detailed error context**: Errors include element IDs and screen state
- **Device information**: Captures platform, OS, and device details
- **Screen state analysis**: Shows which elements are visible when errors occur
- **Enhanced error messages**: More descriptive error messages with context

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Detox E2E Testing Dependencies
The following packages are automatically installed:
- `detox`: E2E testing framework
- `@detox/runners`: Detox test runners

### 3. Build and Setup
```bash
# For Android
npm run e2e:android:setup

# For iOS
npm run e2e:ios:setup
```

## Running Tests

### Basic E2E Tests
```bash
# Android
npm run test:e2e:android

# iOS
npm run test:e2e:ios
```

### Detox E2E Tests
```bash
# Run Detox tests on Android
npm run e2e:test

# Run Detox tests on iOS
npm run e2e:test:ios
```

## Screenshot Locations

### Failure Screenshots Only
- **Location**: `MobileApp/artifacts/[configuration]/[timestamp]/`
- **Naming**: `FAILURE-[test-name]-[timestamp].png`
- **Trigger**: Only generated when tests fail
- **Content**: Includes error details and screen state information

## Test Structure

### Detox Test Helpers

#### `TestHelpers.takeFailureScreenshot(testName, error, elementId)`
Takes a screenshot when a test fails (automatically called by Detox):
```javascript
try {
  await TestHelpers.waitForElement('instagram-carousel', 15000);
} catch (error) {
  await TestHelpers.takeFailureScreenshot('carousel-test', error, 'instagram-carousel');
  throw error;
}
```

#### `TestHelpers.waitForElementWithContext(testID, timeout, context)`
Waits for an element with enhanced error reporting:
```javascript
await TestHelpers.waitForElementWithContext('instagram-carousel', 15000, 'Carousel should be visible after loading');
```

### Test Example with Detox Error Handling

```javascript
it('should display clean Instagram carousel without backend information', async () => {
  try {
    // Wait for home screen and carousel to load
    await TestHelpers.waitForElementWithContext('home-screen', 10000, 'Home screen should be visible');
    await TestHelpers.waitForElement('instagram-carousel', 15000);
    
    // Verify carousel container
    const carousel = element(by.id('instagram-carousel'));
    await expect(carousel).toBeVisible();
    
    // Verify clean carousel header (only title, no subtitle or auto-scroll info)
    const carouselHeader = element(by.id('instagram-feed-header'));
    await expect(carouselHeader).toBeVisible();
    
    const carouselTitle = element(by.id('instagram-feed-title'));
    await expect(carouselTitle).toBeVisible();
    await expect(carouselTitle).toHaveText('📸 Instagram Feed');
    
    // Verify that backend information is NOT present
    try {
      const subtitle = element(by.id('instagram-feed-subtitle'));
      await subtitle.isVisible();
      throw new Error('Subtitle should not be visible in clean UI');
    } catch (error) {
      // Expected - subtitle should not exist
      console.log('✅ Subtitle correctly removed from clean UI');
    }
    
    // Test passed - no screenshot needed
  } catch (error) {
    await TestHelpers.takeFailureScreenshot('clean-carousel-test', error, 'instagram-carousel');
    throw error;
  }
});
```

## Debugging Test Failures

### 1. Check Failure Screenshots
- Look for `FAILURE-` prefixed screenshots in the artifacts folder
- Screenshots include device info and screen state in console logs

### 2. Analyze Console Logs
- Detox logging shows element visibility and screen state
- Device information is logged for failure screenshots
- Error context includes element IDs and descriptions

### 4. Common Debugging Steps

#### Element Not Found
```javascript
// Enhanced error message will show:
// - Element ID being searched
// - Current screen state
// - Visible elements on screen
// - Device information
```

#### Test Timeout
```javascript
// Check for:
// - Screenshot at timeout point
// - Device state when timeout occurred
// - Element visibility status
```

#### Flaky Tests
```javascript
// Use enhanced wait methods:
await TestHelpers.waitForElementWithContext('element-id', 15000, 'Element should be visible after user action');
```

## Best Practices

### 1. Use Detox-Only Testing
```javascript
// ✅ Good - Use Detox framework exclusively
const { device, element, by, expect } = require('detox');

// ❌ Avoid - Don't use other testing frameworks
// const { render, screen } = require('@testing-library/react-native');
```

### 2. Let Detox Handle Screenshots
```javascript
// ✅ Good - Screenshots are automatically taken on failure
// No manual screenshot calls needed

// ❌ Avoid - Don't take manual screenshots
// await TestHelpers.takeScreenshot('test-passed');
```

### 3. Use Descriptive Test Names
```javascript
// ✅ Good
it('should display Instagram carousel with correct structure', async () => {

// ❌ Avoid
it('should work', async () => {
```

### 4. Monitor Device State
```javascript
// The Detox setup automatically captures:
// - Device platform and OS
// - Screen dimensions
// - Visible elements
// - Test environment
```

## Troubleshooting

### Failure Screenshots Not Being Taken
1. Check device permissions
2. Verify Detox configuration
3. Ensure test environment is properly set up

### Detox Tests Not Running
1. Verify Detox is properly installed
2. Check Detox configuration in package.json
3. Ensure device/emulator is available

### Error Messages Not Showing
1. Verify test helpers are properly imported
2. Check that Detox setup is loaded
3. Ensure error handling is implemented

## Configuration Files

### Jest Configuration (`e2e/config/jest.config.js`)
- Detox test runner configuration
- Test timeout and environment setup
- Module resolution settings

### Test Setup (`e2e/config/setup.js`)
- Global error handlers
- Automatic failure screenshots
- Device state monitoring

### Test Helpers (`e2e/utils/testHelpers.js`)
- Failure screenshot methods
- Device information capture
- Screen state analysis

## Support

For issues with the Detox E2E testing setup:
1. Check the console logs for detailed error information
2. Examine the failure screenshots
3. Verify device and environment configuration
4. Review Detox documentation and configuration

The Detox setup provides comprehensive debugging information to help resolve test failures quickly and efficiently.
