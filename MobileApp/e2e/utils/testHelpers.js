const { element, by, device } = require('detox');

/**
 * Utility functions for E2E tests
 */
class TestHelpers {
  /**
   * Wait for an element to be visible
   * @param {string} testID - Test ID of the element
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<Element>} - The element
   */
  static async waitForElement(testID, timeout = 10000) {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      try {
        const el = element(by.id(testID));
        if (await el.isVisible()) {
          return el;
        }
      } catch (error) {
        // Continue waiting
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`Element with testID "${testID}" not visible within ${timeout}ms`);
  }

  /**
   * Wait for an element to have specific text
   * @param {string} testID - Test ID of the element
   * @param {string} expectedText - Expected text content
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<Element>} - The element
   */
  static async waitForText(testID, expectedText, timeout = 10000) {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      try {
        const el = element(by.id(testID));
        const text = await el.getText();
        if (text.includes(expectedText)) {
          return el;
        }
      } catch (error) {
        // Continue waiting
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`Element with testID "${testID}" does not contain text "${expectedText}" within ${timeout}ms`);
  }

  /**
   * Tap an element safely
   * @param {string} testID - Test ID of the element
   * @param {number} timeout - Timeout in milliseconds
   */
  static async tapElement(testID, timeout = 10000) {
    const el = await this.waitForElement(testID, timeout);
    await el.tap();
  }

  /**
   * Type text into an input field safely
   * @param {string} testID - Test ID of the input element
   * @param {string} text - Text to type
   * @param {number} timeout - Timeout in milliseconds
   */
  static async typeText(testID, text, timeout = 10000) {
    const el = await this.waitForElement(testID, timeout);
    await el.clearText();
    await el.typeText(text);
  }

  /**
   * Scroll to an element
   * @param {string} testID - Test ID of the element
   * @param {string} direction - Scroll direction ('up', 'down', 'left', 'right')
   * @param {number} timeout - Timeout in milliseconds
   */
  static async scrollToElement(testID, direction = 'down', timeout = 10000) {
    const el = await this.waitForElement(testID, timeout);
    await el.scrollTo(direction);
  }

  /**
   * Swipe on an element
   * @param {string} testID - Test ID of the element
   * @param {string} direction - Swipe direction ('up', 'down', 'left', 'right')
   * @param {number} timeout - Timeout in milliseconds
   */
  static async swipeElement(testID, direction = 'left', timeout = 10000) {
    const el = await this.waitForElement(testID, timeout);
    await el.swipe(direction);
  }

  /**
   * Navigate to a specific tab
   * @param {string} tabTestID - Test ID of the tab
   */
  static async navigateToTab(tabTestID) {
    await this.tapElement(tabTestID);
    // Wait for navigation to complete
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  /**
   * Take a screenshot on test failure with detailed context
   * @param {string} testName - Name of the test
   * @param {Error} error - The error that occurred
   * @param {string} elementId - Optional element ID that was being tested
   */
  static async takeFailureScreenshot(testName, error, elementId = '') {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const screenshotName = `FAILURE-${testName}-${timestamp}`;
      
      console.log(`🚨 Taking failure screenshot: ${screenshotName}`);
      console.log(`❌ Error: ${error.message}`);
      if (elementId) {
        console.log(`🎯 Element being tested: ${elementId}`);
      }
      
      await device.takeScreenshot(screenshotName);
      
      // Capture current screen state
      const screenState = await this.getCurrentScreenState();
      console.log(`📊 Screen state: ${JSON.stringify(screenState, null, 2)}`);
      
      return screenshotName;
    } catch (screenshotError) {
      console.error('❌ Failed to take failure screenshot:', screenshotError);
    }
  }

  /**
   * Reload the React Native app
   */
  static async reloadApp() {
    await device.reloadReactNative();
  }

  /**
   * Launch app with specific options
   * @param {Object} options - Launch options
   */
  static async launchApp(options = {}) {
    await device.launchApp({
      newInstance: true,
      delete: true,
      ...options
    });
  }

  /**
   * Terminate the app
   */
  static async terminateApp() {
    await device.terminateApp();
  }

  /**
   * Wait for a specific condition to be true
   * @param {Function} condition - Function that returns a boolean
   * @param {number} timeout - Timeout in milliseconds
   * @param {string} description - Description of the condition
   */
  static async waitForCondition(condition, timeout = 10000, description = 'condition') {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      try {
        if (await condition()) {
          return true;
        }
      } catch (error) {
        // Continue waiting
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`${description} not met within ${timeout}ms`);
  }

  /**
   * Check if an element exists (without waiting)
   * @param {string} testID - Test ID of the element
   * @returns {Promise<boolean>} - Whether the element exists
   */
  static async elementExists(testID) {
    try {
      const el = element(by.id(testID));
      return await el.isVisible();
    } catch (error) {
      return false;
    }
  }

  /**
   * Get text from an element safely
   * @param {string} testID - Test ID of the element
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<string>} - The text content
   */
  static async getElementText(testID, timeout = 10000) {
    const el = await this.waitForElement(testID, timeout);
    return await el.getText();
  }

  /**
   * Check if an element is enabled
   * @param {string} testID - Test ID of the element
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<boolean>} - Whether the element is enabled
   */
  static async isElementEnabled(testID, timeout = 10000) {
    const el = await this.waitForElement(testID, timeout);
    return await el.isEnabled();
  }

  /**
   * Get device information for debugging
   * @returns {Promise<Object>} - Device information
   */
  static async getDeviceInfo() {
    try {
      const platform = device.getPlatform();
      const name = device.name || 'Unknown';
      const os = device.os || 'Unknown';
      
      return {
        platform,
        name,
        os,
        timestamp: new Date().toISOString(),
        testEnvironment: process.env.NODE_ENV || 'development'
      };
    } catch (error) {
      return {
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Get current screen state for debugging
   * @returns {Promise<Object>} - Current screen state
   */
  static async getCurrentScreenState() {
    try {
      const visibleElements = [];
      
      // Check for common elements
      const commonElements = [
        'instagram-carousel',
        'instagram-feed-header',
        'instagram-feed-title',
        'home-screen',
        'loading-text',
        'empty-text'
      ];
      
      for (const elementId of commonElements) {
        try {
          const el = element(by.id(elementId));
          if (await el.isVisible()) {
            const text = await el.getText().catch(() => 'N/A');
            visibleElements.push({ id: elementId, text });
          }
        } catch (error) {
          // Element not found or not visible
        }
      }
      
      return {
        visibleElements,
        timestamp: new Date().toISOString(),
        screenWidth: device.width || 'Unknown',
        screenHeight: device.height || 'Unknown'
      };
    } catch (error) {
      return {
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Enhanced wait for element with better error reporting
   * @param {string} testID - Test ID of the element
   * @param {number} timeout - Timeout in milliseconds
   * @param {string} context - Context for error reporting
   * @returns {Promise<Element>} - The element
   */
  static async waitForElementWithContext(testID, timeout = 10000, context = '') {
    try {
      return await this.waitForElement(testID, timeout);
    } catch (error) {
      // Take a screenshot before throwing the error
      await this.takeFailureScreenshot(
        `waitForElement-${testID}`,
        error,
        testID
      );
      
      const enhancedError = new Error(
        `Element with testID "${testID}" not visible within ${timeout}ms${context ? ` - ${context}` : ''}`
      );
      enhancedError.originalError = error;
      throw enhancedError;
    }
  }


}

module.exports = TestHelpers;
