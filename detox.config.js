module.exports = {
  testRunner: 'jest',
  runnerConfig: 'e2e/config/jest.config.js',
  configurations: {
    'android.debug': {
      type: 'android.emulator',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      build: 'cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug',
      device: {
        avdName: 'Pixel_7_API_34'
      },
      artifacts: {
        screenshot: {
          enabled: true,
          shouldTakeAutomaticSnapshots: true,
          keepOnlyFailedTestsArtifacts: false
        },
        video: {
          enabled: true,
          keepOnlyFailedTestsArtifacts: false
        },
        log: {
          enabled: true,
          keepOnlyFailedTestsArtifacts: false
        }
      }
    }
  },
  globalSetup: 'e2e/config/globalSetup.js',
  globalTeardown: 'e2e/config/globalTeardown.js',
  testTimeout: 120000,
  behavior: {
    init: {
      exposeGlobals: false
    }
  }
};
