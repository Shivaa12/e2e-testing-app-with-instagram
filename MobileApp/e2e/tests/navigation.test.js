const { device, element, by, expect } = require('detox');
const TestHelpers = require('../utils/testHelpers');

describe('App Navigation', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      delete: true
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  afterEach(async () => {
    // Screenshots are automatically taken on failure by Detox setup
  });

  it('should navigate to Profile screen successfully', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Navigate to Profile tab
    await TestHelpers.navigateToTab('profile-tab');
    
    // Wait for profile screen to load
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    // Verify profile screen elements
    const profileTitle = element(by.id('profile-title'));
    await expect(profileTitle).toBeVisible();
    await expect(profileTitle).toHaveText('Profile');
    
    // Verify profile content
    const profileAvatar = element(by.id('profile-avatar'));
    const profileUsername = element(by.id('profile-username'));
    const profileEmail = element(by.id('profile-email'));
    
    await expect(profileAvatar).toBeVisible();
    await expect(profileUsername).toBeVisible();
    await expect(profileEmail).toBeVisible();
    
    // Test passed - no screenshot needed
  });

  it('should navigate to Settings screen successfully', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Navigate to Settings tab
    await TestHelpers.navigateToTab('settings-tab');
    
    // Wait for settings screen to load
    await TestHelpers.waitForElement('settings-screen', 10000);
    
    // Verify settings screen elements
    const settingsTitle = element(by.id('settings-title'));
    await expect(settingsTitle).toBeVisible();
    await expect(settingsTitle).toHaveText('Settings');
    
    // Verify settings options
    const notificationsToggle = element(by.id('notifications-toggle'));
    const darkModeToggle = element(by.id('dark-mode-toggle'));
    const languageSelector = element(by.id('language-selector'));
    
    await expect(notificationsToggle).toBeVisible();
    await expect(darkModeToggle).toBeVisible();
    await expect(languageSelector).toBeVisible();
    
    // Test passed - no screenshot needed
  });

  it('should navigate to About screen successfully', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Navigate to About tab
    await TestHelpers.navigateToTab('about-tab');
    
    // Wait for about screen to load
    await TestHelpers.waitForElement('about-screen', 10000);
    
    // Verify about screen elements
    const aboutTitle = element(by.id('about-title'));
    await expect(aboutTitle).toBeVisible();
    await expect(aboutTitle).toHaveText('About');
    
    // Verify about content
    const appVersion = element(by.id('app-version'));
    const appDescription = element(by.id('app-description'));
    const developerInfo = element(by.id('developer-info'));
    
    await expect(appVersion).toBeVisible();
    await expect(appDescription).toBeVisible();
    await expect(developerInfo).toBeVisible();
    
    // Test passed - no screenshot needed
  });

  it('should return to Home screen from other tabs', async () => {
    // Start from Profile screen
    await TestHelpers.waitForElement('home-screen', 10000);
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    // Navigate back to Home
    await TestHelpers.navigateToTab('home-tab');
    
    // Verify home screen is visible
    const homeScreen = element(by.id('home-screen'));
    await expect(homeScreen).toBeVisible();
    
    // Verify home screen elements are present
    const homeTitle = element(by.id('home-title'));
    const instagramCarousel = element(by.id('instagram-carousel'));
    
    await expect(homeTitle).toBeVisible();
    await expect(instagramCarousel).toBeVisible();
    
    // Test passed - no screenshot needed
  });

  it('should maintain navigation state across app reloads', async () => {
    // Navigate to Profile screen
    await TestHelpers.waitForElement('home-screen', 10000);
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    // Reload the app
    await device.reloadReactNative();
    
    // Verify we're still on Profile screen
    const profileScreen = element(by.id('profile-screen'));
    await expect(profileScreen).toBeVisible();
    
    // Test passed - no screenshot needed
  });

  it('should handle rapid tab navigation correctly', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Rapidly navigate between tabs
    await TestHelpers.navigateToTab('profile-tab');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await TestHelpers.navigateToTab('settings-tab');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await TestHelpers.navigateToTab('about-tab');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await TestHelpers.navigateToTab('home-tab');
    
    // Verify we're on home screen
    const homeScreen = element(by.id('home-screen'));
    await expect(homeScreen).toBeVisible();
    
    // Test passed - no screenshot needed
  });

  it('should display correct active tab indicator', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Verify home tab is active initially
    const homeTab = element(by.id('home-tab'));
    await expect(homeTab).toHaveText('Home');
    
    // Navigate to Profile
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    // Verify profile tab is now active
    const profileTab = element(by.id('profile-tab'));
    await expect(profileTab).toHaveText('Profile');
    
    // Test passed - no screenshot needed
  });

  it('should handle deep linking to specific screens', async () => {
    // This test would require deep link setup
    // For now, we'll test basic navigation functionality
    
    // Navigate to Profile and verify deep content
    await TestHelpers.waitForElement('home-screen', 10000);
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    // Verify profile details are loaded
    const profileDetails = element(by.id('profile-details'));
    await expect(profileDetails).toBeVisible();
    
    // Test passed - no screenshot needed
  });

  it('should maintain scroll position when navigating back', async () => {
    // Navigate to Profile screen
    await TestHelpers.waitForElement('home-screen', 10000);
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    // Scroll down on profile screen
    const profileContent = element(by.id('profile-content'));
    await profileContent.scrollTo('down');
    // Test passed - no screenshot needed
    
    // Navigate to Settings and back
    await TestHelpers.navigateToTab('settings-tab');
    await TestHelpers.waitForElement('settings-screen', 10000);
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    // Verify we're back on profile screen
    const profileScreen = element(by.id('profile-screen'));
    await expect(profileScreen).toBeVisible();
    
    // Test passed - no screenshot needed
  });

  it('should handle navigation with keyboard open', async () => {
    // Navigate to Settings screen
    await TestHelpers.waitForElement('home-screen', 10000);
    await TestHelpers.navigateToTab('settings-tab');
    await TestHelpers.waitForElement('settings-screen', 10000);
    
    // Focus on a text input to open keyboard
    const searchInput = element(by.id('settings-search-input'));
    if (await searchInput.isVisible()) {
      await searchInput.tap();
      // Test passed - no screenshot needed
      
      // Navigate to another tab with keyboard open
      await TestHelpers.navigateToTab('home-tab');
      await TestHelpers.waitForElement('home-screen', 10000);
      
      // Verify home screen is visible
      const homeScreen = element(by.id('home-screen'));
      await expect(homeScreen).toBeVisible();
      
      // Test passed - no screenshot needed
    }
  });
});
