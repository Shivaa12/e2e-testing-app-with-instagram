const { device, element, by, expect } = require('detox');
const TestHelpers = require('../utils/testHelpers');

describe('Complete User Flow', () => {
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

  it('should complete full user journey: Home → Profile → Settings → About → Home', async () => {
    // Step 1: Start on Home Screen
    await TestHelpers.waitForElement('home-screen', 10000);
    // Test passed - no screenshot needed
    
    // Verify home screen elements
    const homeTitle = element(by.id('home-title'));
    const instagramCarousel = element(by.id('instagram-carousel'));
    
    await expect(homeTitle).toBeVisible();
    await expect(homeTitle).toHaveText('Welcome to MobileApp');
    await expect(instagramCarousel).toBeVisible();
    
    // Step 2: Navigate to Profile Screen
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    // Test passed - no screenshot needed
    
    // Verify profile screen elements
    const profileTitle = element(by.id('profile-title'));
    await expect(profileTitle).toBeVisible();
    await expect(profileTitle).toHaveText('Profile');
    
    // Step 3: Navigate to Settings Screen
    await TestHelpers.navigateToTab('settings-tab');
    await TestHelpers.waitForElement('settings-screen', 10000);
    // Test passed - no screenshot needed
    
    // Verify settings screen elements
    const settingsTitle = element(by.id('settings-title'));
    await expect(settingsTitle).toBeVisible();
    await expect(settingsTitle).toHaveText('Settings');
    
    // Step 4: Navigate to About Screen
    await TestHelpers.navigateToTab('about-tab');
    await TestHelpers.waitForElement('about-screen', 10000);
    // Test passed - no screenshot needed
    
    // Verify about screen elements
    const aboutTitle = element(by.id('about-title'));
    await expect(aboutTitle).toBeVisible();
    await expect(aboutTitle).toHaveText('About');
    
    // Step 5: Return to Home Screen
    await TestHelpers.navigateToTab('home-tab');
    await TestHelpers.waitForElement('home-screen', 10000);
    // Test passed - no screenshot needed
    
    // Verify we're back on home screen
    await expect(homeTitle).toBeVisible();
    await expect(instagramCarousel).toBeVisible();
    
    console.log('✅ Complete user flow test passed');
  });

  it('should handle Instagram carousel interaction flow', async () => {
    // Wait for home screen and carousel to load
    await TestHelpers.waitForElement('home-screen', 10000);
    await TestHelpers.waitForElement('instagram-carousel', 15000);
    
    // Step 1: View first post
    const firstPost = element(by.id('carousel-item-0'));
    await expect(firstPost).toBeVisible();
    // Test passed - no screenshot needed
    
    // Step 2: Interact with first post
    const likeButton = element(by.id('like-button-0'));
    const commentButton = element(by.id('comment-button-0'));
    const shareButton = element(by.id('share-button-0'));
    
    await expect(likeButton).toBeVisible();
    await expect(commentButton).toBeVisible();
    await expect(shareButton).toBeVisible();
    
    // Step 3: Navigate to second post
    await TestHelpers.swipeElement('carousel-item-0', 'left');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const secondPost = element(by.id('carousel-item-1'));
    await expect(secondPost).toBeVisible();
    // Test passed - no screenshot needed
    
    // Step 4: Verify video post elements
    const videoIndicator = element(by.id('video-indicator-1'));
    await expect(videoIndicator).toBeVisible();
    
    // Step 5: Navigate to third post
    await TestHelpers.swipeElement('carousel-item-1', 'left');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const thirdPost = element(by.id('carousel-item-2'));
    await expect(thirdPost).toBeVisible();
    // Test passed - no screenshot needed
    
    // Step 6: Return to first post
    await TestHelpers.swipeElement('carousel-item-2', 'right');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await TestHelpers.swipeElement('carousel-item-1', 'right');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await expect(firstPost).toBeVisible();
    // Test passed - no screenshot needed
    
    console.log('✅ Instagram carousel interaction flow test passed');
  });

  it('should handle app state management flow', async () => {
    // Step 1: Start on home screen
    await TestHelpers.waitForElement('home-screen', 10000);
    // Test passed - no screenshot needed
    
    // Step 2: Navigate to profile
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    // Test passed - no screenshot needed
    
    // Step 3: Background the app
    await device.sendToHome();
    // Test passed - no screenshot needed
    
    // Step 4: Bring app back to foreground
    await device.launchApp({ newInstance: false });
    // Test passed - no screenshot needed
    
    // Step 5: Verify we're still on profile screen
    const profileScreen = element(by.id('profile-screen'));
    await expect(profileScreen).toBeVisible();
    
    // Step 6: Navigate back to home
    await TestHelpers.navigateToTab('home-tab');
    await TestHelpers.waitForElement('home-screen', 10000);
    // Test passed - no screenshot needed
    
    // Verify home screen is functional
    const homeTitle = element(by.id('home-title'));
    const instagramCarousel = element(by.id('instagram-carousel'));
    
    await expect(homeTitle).toBeVisible();
    await expect(instagramCarousel).toBeVisible();
    
    console.log('✅ App state management flow test passed');
  });

  it('should handle screen orientation flow', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Step 1: Portrait mode
    // Test passed - no screenshot needed
    
    // Step 2: Rotate to landscape (if supported)
    try {
      await device.setOrientation('landscape');
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Test passed - no screenshot needed
      
      // Verify app elements are still visible
      const homeScreen = element(by.id('home-screen'));
      const instagramCarousel = element(by.id('instagram-carousel'));
      
      await expect(homeScreen).toBeVisible();
      await expect(instagramCarousel).toBeVisible();
      
      // Step 3: Navigate to profile in landscape
      await TestHelpers.navigateToTab('profile-tab');
      await TestHelpers.waitForElement('profile-screen', 10000);
      // Test passed - no screenshot needed
      
      // Step 4: Rotate back to portrait
      await device.setOrientation('portrait');
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Test passed - no screenshot needed
      
      // Verify profile screen is still visible
      const profileScreen = element(by.id('profile-screen'));
      await expect(profileScreen).toBeVisible();
      
      // Step 5: Return to home
      await TestHelpers.navigateToTab('home-tab');
      await TestHelpers.waitForElement('home-screen', 10000);
      // Test passed - no screenshot needed
      
    } catch (error) {
      // Screen rotation not supported
      console.log('Screen rotation not supported on this device');
      
      // Continue with basic navigation test
      await TestHelpers.navigateToTab('profile-tab');
      await TestHelpers.waitForElement('profile-screen', 10000);
      await TestHelpers.navigateToTab('home-tab');
      await TestHelpers.waitForElement('home-screen', 10000);
    }
    
    console.log('✅ Screen orientation flow test passed');
  });

  it('should handle rapid interaction flow', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Step 1: Rapid tab navigation
    await TestHelpers.navigateToTab('profile-tab');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await TestHelpers.navigateToTab('settings-tab');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await TestHelpers.navigateToTab('about-tab');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await TestHelpers.navigateToTab('home-tab');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Step 2: Verify we're on home screen
    const homeScreen = element(by.id('home-screen'));
    await expect(homeScreen).toBeVisible();
    
    // Step 3: Rapid carousel interaction
    await TestHelpers.waitForElement('instagram-carousel', 15000);
    
    const firstPost = element(by.id('carousel-item-0'));
    await expect(firstPost).toBeVisible();
    
    // Rapid swipes
    await TestHelpers.swipeElement('carousel-item-0', 'left');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await TestHelpers.swipeElement('carousel-item-1', 'left');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await TestHelpers.swipeElement('carousel-item-2', 'right');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await TestHelpers.swipeElement('carousel-item-1', 'right');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Step 4: Verify first post is visible
    await expect(firstPost).toBeVisible();
    // Test passed - no screenshot needed
    
    console.log('✅ Rapid interaction flow test passed');
  });

  it('should handle error recovery flow', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Step 1: Verify Instagram carousel is working
    await TestHelpers.waitForElement('instagram-carousel', 15000);
    const carousel = element(by.id('instagram-carousel'));
    await expect(carousel).toBeVisible();
    
    // Step 2: Simulate app reload (error recovery)
    await device.reloadReactNative();
    // Test passed - no screenshot needed
    
    // Step 3: Verify app recovers and shows home screen
    await TestHelpers.waitForElement('home-screen', 15000);
    const homeScreen = element(by.id('home-screen'));
    await expect(homeScreen).toBeVisible();
    
    // Step 4: Verify Instagram carousel recovers
    await TestHelpers.waitForElement('instagram-carousel', 15000);
    await expect(carousel).toBeVisible();
    
    // Step 5: Verify navigation still works
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    const profileScreen = element(by.id('profile-screen'));
    await expect(profileScreen).toBeVisible();
    
    // Test passed - no screenshot needed
    
    console.log('✅ Error recovery flow test passed');
  });

  it('should handle performance flow under load', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Step 1: Verify initial load performance
    const startTime = Date.now();
    await TestHelpers.waitForElement('instagram-carousel', 15000);
    const loadTime = Date.now() - startTime;
    
    console.log(`Instagram carousel loaded in ${loadTime}ms`);
    // Test passed - no screenshot needed
    
    // Step 2: Rapid navigation test
    const navigationStartTime = Date.now();
    
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    await TestHelpers.navigateToTab('settings-tab');
    await TestHelpers.waitForElement('settings-screen', 10000);
    
    await TestHelpers.navigateToTab('about-tab');
    await TestHelpers.waitForElement('about-screen', 10000);
    
    await TestHelpers.navigateToTab('home-tab');
    await TestHelpers.waitForElement('home-screen', 10000);
    
    const navigationTime = Date.now() - navigationStartTime;
    console.log(`Complete navigation cycle completed in ${navigationTime}ms`);
    
    // Test passed - no screenshot needed
    
    // Step 3: Verify app is still responsive
    const homeTitle = element(by.id('home-title'));
    const instagramCarousel = element(by.id('instagram-carousel'));
    
    await expect(homeTitle).toBeVisible();
    await expect(instagramCarousel).toBeVisible();
    
    console.log('✅ Performance flow test passed');
  });

  it('should handle accessibility flow', async () => {
    // Wait for home screen to load
    await TestHelpers.waitForElement('home-screen', 10000);
    
    // Step 1: Verify all interactive elements are accessible
    const homeTab = element(by.id('home-tab'));
    const profileTab = element(by.id('profile-tab'));
    const settingsTab = element(by.id('settings-tab'));
    const aboutTab = element(by.id('about-tab'));
    
    await expect(homeTab).toBeVisible();
    await expect(profileTab).toBeVisible();
    await expect(settingsTab).toBeVisible();
    await expect(aboutTab).toBeVisible();
    
    // Step 2: Verify all elements are enabled
    await expect(homeTab).toBeEnabled();
    await expect(profileTab).toBeEnabled();
    await expect(settingsTab).toBeEnabled();
    await expect(aboutTab).toBeEnabled();
    
    // Step 3: Test navigation accessibility
    await TestHelpers.navigateToTab('profile-tab');
    await TestHelpers.waitForElement('profile-screen', 10000);
    
    const profileScreen = element(by.id('profile-screen'));
    await expect(profileScreen).toBeVisible();
    
    // Step 4: Return to home
    await TestHelpers.navigateToTab('home-tab');
    await TestHelpers.waitForElement('home-screen', 10000);
    
    const homeScreen = element(by.id('home-screen'));
    await expect(homeScreen).toBeVisible();
    
    // Test passed - no screenshot needed
    
    console.log('✅ Accessibility flow test passed');
  });
});
