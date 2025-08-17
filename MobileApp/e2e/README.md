# 🧪 Detox E2E Testing Framework

A complete End-to-End (E2E) automation testing framework for React Native apps using Detox with Jest.

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **React Native** 0.72+
- **Android Studio** (for Android testing)
- **Xcode** 14+ (for iOS testing, macOS only)
- **Java** 11+ (for Android builds)

### Installation

1. **Install Detox globally:**
   ```bash
   npm install -g detox-cli
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

3. **Verify Detox installation:**
   ```bash
   npm run detox:doctor
   ```

## 📱 Platform Setup

### Android Setup

1. **Install Android SDK:**
   - Download and install [Android Studio](https://developer.android.com/studio)
   - Install Android SDK Platform 33
   - Install Android SDK Build-Tools 33.0.0
   - Install Android Emulator

2. **Create Android Virtual Device (AVD):**
   ```bash
   # List available devices
   avdmanager list avd
   
   # Create Pixel 7 AVD (recommended)
   avdmanager create avd -n "Pixel_7_API_34" -k "system-images;android-34;google_apis;x86_64" -d "pixel_7"
   ```

3. **Start Android Emulator:**
   ```bash
   # Start the emulator
   emulator -avd Pixel_7_API_34
   ```

### iOS Setup (macOS only)

1. **Install Xcode:**
   - Download from [App Store](https://apps.apple.com/us/app/xcode/id497799835)
   - Install iOS Simulator

2. **Install iOS Simulator:**
   ```bash
   # List available simulators
   xcrun simctl list devices
   
   # Create iPhone 15 simulator (recommended)
   xcrun simctl create "iPhone 15" "iPhone 15" "iOS17.0"
   ```

3. **Start iOS Simulator:**
   ```bash
   # Start the simulator
   open -a Simulator
   ```

## 🏗️ Building the App

### Android Build

```bash
# Build debug APK
npm run build:android:debug

# Build release APK
npm run build:android:release

# Build with Detox
npm run detox:build:android
```

### iOS Build

```bash
# Build debug app
npm run build:ios:debug

# Build release app
npm run build:ios:release

# Build with Detox
npm run detox:build:ios
```

## 🧪 Running Tests

### Basic Test Commands

```bash
# Run all E2E tests on Android
npm run test:e2e:android

# Run all E2E tests on iOS
npm run test:e2e:ios

# Run specific test suite
npm run test:e2e:suite -- --configuration android.debug --grep "App Launch"
```

### Test Configuration

The framework supports multiple configurations:

- **`android.debug`** - Android debug build
- **`android.release`** - Android release build
- **`ios.debug`** - iOS debug build
- **`ios.release`** - iOS release build

### Running Specific Tests

```bash
# Run only app launch tests
npm run test:e2e:android -- --grep "App Launch"

# Run only navigation tests
npm run test:e2e:ios -- --grep "Navigation"

# Run tests with specific tags
npm run test:e2e:android -- --grep "@smoke"
```

## 📁 Project Structure

```
e2e/
├── config/                 # Configuration files
│   ├── jest.config.js     # Jest configuration
│   ├── setup.js           # Test setup and utilities
│   ├── globalSetup.js     # Global test setup
│   └── globalTeardown.js  # Global test cleanup
├── utils/                  # Utility functions
│   ├── testHelpers.js     # Common test helpers
│   └── mockData.js        # Mock data and API responses
├── tests/                  # Test files
│   ├── app-launch.test.js # App launch and home screen tests
│   ├── navigation.test.js # Navigation between screens
│   ├── instagram-carousel.test.js # Instagram carousel tests
│   └── user-flow.test.js  # Complete user journey tests
├── artifacts/              # Test artifacts (screenshots, videos, logs)
├── reports/                # Test reports and coverage
└── README.md               # This file
```

## 🎯 Test Categories

### 1. App Launch Tests (`app-launch.test.js`)
- App startup and initialization
- Home screen display
- Instagram carousel loading
- Navigation tab visibility
- Stats cards display
- App state management

### 2. Navigation Tests (`navigation.test.js`)
- Tab navigation between screens
- Screen state preservation
- Deep linking support
- Navigation performance
- Keyboard handling

### 3. Instagram Carousel Tests (`instagram-carousel.test.js`)
- Carousel structure and layout
- Post display and content
- Instagram-like UI elements
- Action buttons functionality
- Swipe gestures and navigation
- Auto-scroll behavior
- Video post indicators

### 4. User Flow Tests (`user-flow.test.js`)
- Complete user journeys
- Cross-screen interactions
- App state management
- Performance under load
- Error recovery scenarios
- Accessibility features

## 🛠️ Test Utilities

### TestHelpers Class

The `TestHelpers` class provides common testing operations:

```javascript
const TestHelpers = require('../utils/testHelpers');

// Wait for element
await TestHelpers.waitForElement('button-id', 10000);

// Type text
await TestHelpers.typeText('input-id', 'Hello World');

// Tap element
await TestHelpers.tapElement('button-id');

// Scroll to element
await TestHelpers.scrollToElement('content-id', 'down');

// Take screenshot
await TestHelpers.takeScreenshot('test-step');
```

### Mock Data

Comprehensive mock data for testing:

```javascript
const { mockUsers, mockInstagramPosts, mockApiResponses } = require('../utils/mockData');

// Use mock user credentials
const validUser = mockUsers.valid;

// Use mock Instagram posts
const testPosts = mockInstagramPosts;

// Use mock API responses
const loginResponse = mockApiResponses.login.success;
```

## 📊 Test Reports

### Automatic Artifacts

Detox automatically captures:

- **Screenshots** - On test completion and failures
- **Videos** - Complete test execution recordings
- **Logs** - Detailed test execution logs

### HTML Reports

Jest HTML reporter generates detailed reports:

```bash
# Reports are automatically generated in e2e/reports/
# Open e2e/reports/e2e-report.html in your browser
```

### Coverage Reports

Code coverage information:

```bash
# Coverage reports in e2e/coverage/
# Open e2e/coverage/lcov-report/index.html
```

## 🔧 Configuration

### Detox Configuration

Main configuration in `detox.config.js`:

```javascript
module.exports = {
  testRunner: 'jest',
  runnerConfig: 'e2e/config/jest.config.js',
  configurations: {
    'android.debug': {
      type: 'android.emulator',
      device: { avdName: 'Pixel_7_API_34' }
    },
    'ios.debug': {
      type: 'ios.simulator',
      device: { type: 'iPhone 15', os: 'latest' }
    }
  }
};
```

### Jest Configuration

E2E-specific Jest configuration in `e2e/config/jest.config.js`:

```javascript
module.exports = {
  testMatch: ['<rootDir>/e2e/**/*.test.js'],
  testTimeout: 120000,
  maxWorkers: 1,
  setupFilesAfterEnv: ['<rootDir>/e2e/config/setup.js']
};
```

## 🚀 CI/CD Integration

### GitHub Actions

The framework includes a complete GitHub Actions workflow:

- **Automatic testing** on push/PR to main/develop
- **Multi-platform testing** (Android + iOS)
- **Matrix testing** across different API levels and iOS versions
- **Caching** for dependencies and build artifacts
- **Artifact collection** for test results and reports

### Manual Trigger

Manually trigger tests:

```bash
# In GitHub repository
Actions → E2E Tests → Run workflow
# Select platform: ios, android, or both
```

### CI Commands

```bash
# Install dependencies
npm ci

# Build for testing
npm run detox:build:android  # or ios

# Run tests
npm run test:e2e:android     # or ios
```

## 🐛 Troubleshooting

### Common Issues

1. **Emulator/Simulator not starting:**
   ```bash
   # Check device status
   adb devices                    # Android
   xcrun simctl list devices     # iOS
   
   # Restart device
   adb emu kill                  # Android
   xcrun simctl shutdown all     # iOS
   ```

2. **Build failures:**
   ```bash
   # Clean builds
   npm run detox:clean
   
   # Rebuild
   npm run detox:build:android   # or ios
   ```

3. **Test timeouts:**
   ```bash
   # Increase timeout in jest.config.js
   testTimeout: 180000  # 3 minutes
   ```

4. **Element not found:**
   ```bash
   # Check testID in components
   # Verify element is visible
   # Use TestHelpers.waitForElement()
   ```

### Debug Mode

Enable debug logging:

```bash
# Set environment variable
export DETOX_LOG_LEVEL=debug

# Run tests with verbose output
npm run test:e2e:android -- --verbose
```

### Performance Issues

```bash
# Reduce test concurrency
maxWorkers: 1

# Increase timeouts
testTimeout: 180000

# Use specific device configurations
device: { avdName: 'Pixel_7_API_34' }
```

## 📚 Best Practices

### Writing Tests

1. **Use descriptive test names:**
   ```javascript
   it('should display Instagram carousel with correct structure', async () => {
     // Test implementation
   });
   ```

2. **Group related tests:**
   ```javascript
   describe('Instagram Carousel Functionality', () => {
     it('should display posts correctly', async () => {});
     it('should handle navigation', async () => {});
   });
   ```

3. **Use TestHelpers for common operations:**
   ```javascript
   await TestHelpers.waitForElement('element-id');
   await TestHelpers.tapElement('button-id');
   ```

4. **Take screenshots at key points:**
   ```javascript
   await TestHelpers.takeScreenshot('test-step-name');
   ```

### Test Organization

1. **Arrange-Act-Assert pattern:**
   ```javascript
   // Arrange
   await TestHelpers.waitForElement('home-screen');
   
   // Act
   await TestHelpers.navigateToTab('profile-tab');
   
   // Assert
   const profileScreen = element(by.id('profile-screen'));
   await expect(profileScreen).toBeVisible();
   ```

2. **Use beforeEach for setup:**
   ```javascript
   beforeEach(async () => {
     await device.reloadReactNative();
   });
   ```

3. **Clean up in afterEach:**
   ```javascript
   afterEach(async () => {
     await TestHelpers.takeScreenshot('test-completion');
   });
   ```

## 🔄 Maintenance

### Regular Updates

1. **Update Detox:**
   ```bash
   npm update detox
   npm run detox:doctor
   ```

2. **Update test dependencies:**
   ```bash
   npm update jest jest-html-reporters
   ```

3. **Review test selectors:**
   - Update testIDs when components change
   - Verify element visibility conditions
   - Check for new UI elements

### Test Maintenance

1. **Review test results regularly**
2. **Update mock data as needed**
3. **Add tests for new features**
4. **Remove obsolete tests**
5. **Optimize test performance**

## 📞 Support

### Resources

- [Detox Documentation](https://wix.github.io/Detox/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Native Testing](https://reactnative.dev/docs/testing)

### Issues

- Check troubleshooting section above
- Review test logs and artifacts
- Verify device/emulator setup
- Check component testIDs

---

## 🎉 Ready to Test!

Your Detox E2E testing framework is now fully configured and ready to use. Start with the basic tests and gradually expand your test coverage as your app grows.

Happy testing! 🚀✨
