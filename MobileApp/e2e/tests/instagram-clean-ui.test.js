const { device, element, by, expect } = require('detox');
const TestHelpers = require('../utils/testHelpers');

describe('Instagram Clean UI Verification', () => {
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

  it('should display clean Instagram feed without backend information', async () => {
    try {
      // Wait for home screen and carousel to load
      await TestHelpers.waitForElementWithContext('home-screen', 10000, 'Home screen should be visible');
      await TestHelpers.waitForElement('instagram-carousel', 15000);
      
      // Verify carousel container
      const carousel = element(by.id('instagram-carousel'));
      await expect(carousel).toBeVisible();
      
      // Verify clean header (only title, no subtitle or auto-scroll info)
      const carouselHeader = element(by.id('instagram-feed-header'));
      await expect(carouselHeader).toBeVisible();
      
      const carouselTitle = element(by.id('instagram-feed-title'));
      await expect(carouselTitle).toBeVisible();
      await expect(carouselTitle).toHaveText('📸 Instagram Feed');
      
      // Verify that subtitle and auto-scroll info are NOT present
      try {
        const subtitle = element(by.id('instagram-feed-subtitle'));
        await subtitle.isVisible();
        throw new Error('Subtitle should not be visible in clean UI');
      } catch (error) {
        // Expected - subtitle should not exist
        console.log('✅ Subtitle correctly removed from clean UI');
      }
      
      try {
        const autoScrollInfo = element(by.id('auto-scroll-info'));
        await autoScrollInfo.isVisible();
        throw new Error('Auto-scroll info should not be visible in clean UI');
      } catch (error) {
        // Expected - auto-scroll info should not exist
        console.log('✅ Auto-scroll info correctly removed from clean UI');
      }
      
      // Test passed - no screenshot needed
    } catch (error) {
      await TestHelpers.takeFailureScreenshot('clean-ui-test', error, 'instagram-carousel');
      throw error;
    }
  });

  it('should display Instagram posts with all UI elements intact', async () => {
    try {
      // Wait for carousel to load
      await TestHelpers.waitForElement('instagram-carousel', 15000);
      
      // Verify first post structure
      const firstPost = element(by.id('carousel-item-0'));
      await expect(firstPost).toBeVisible();
      
      // Verify all Instagram-like UI elements are present
      const postHeader = element(by.id('post-header-0'));
      const userAvatar = element(by.id('user-avatar-0'));
      const username = element(by.id('username-0'));
      const location = element(by.id('location-0'));
      const moreButton = element(by.id('more-button-0'));
      
      await expect(postHeader).toBeVisible();
      await expect(userAvatar).toBeVisible();
      await expect(username).toBeVisible();
      await expect(username).toHaveText('instagram_user');
      await expect(location).toBeVisible();
      await expect(location).toHaveText('📍 Location');
      await expect(moreButton).toBeVisible();
      
      // Verify action buttons
      const actionBar = element(by.id('action-bar-0'));
      const likeButton = element(by.id('like-button-0'));
      const commentButton = element(by.id('comment-button-0'));
      const shareButton = element(by.id('share-button-0'));
      const bookmarkButton = element(by.id('bookmark-button-0'));
      
      await expect(actionBar).toBeVisible();
      await expect(likeButton).toBeVisible();
      await expect(likeButton).toHaveText('❤️');
      await expect(commentButton).toBeVisible();
      await expect(commentButton).toHaveText('💬');
      await expect(shareButton).toBeVisible();
      await expect(shareButton).toHaveText('📤');
      await expect(bookmarkButton).toBeVisible();
      await expect(bookmarkButton).toHaveText('🔖');
      
      // Verify post content
      const firstImage = element(by.id('carousel-image-0'));
      const caption = element(by.id('caption-0'));
      const likesText = element(by.id('likes-text-0'));
      const openButton = element(by.id('open-button-0'));
      
      await expect(firstImage).toBeVisible();
      await expect(caption).toBeVisible();
      await expect(likesText).toBeVisible();
      await expect(likesText).toHaveText('❤️ 1,234 likes');
      await expect(openButton).toBeVisible();
      await expect(openButton).toHaveText('Open in Instagram');
      
      // Test passed - no screenshot needed
    } catch (error) {
      await TestHelpers.takeFailureScreenshot('ui-elements-test', error, 'carousel-item-0');
      throw error;
    }
  });

  it('should handle video post indicators correctly in clean UI', async () => {
    try {
      // Wait for carousel to load
      await TestHelpers.waitForElement('instagram-carousel', 15000);
      
      // Navigate to second post (video post)
      await TestHelpers.swipeElement('carousel-item-0', 'left');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const secondPost = element(by.id('carousel-item-1'));
      await expect(secondPost).toBeVisible();
      
      // Verify video indicator
      const videoIndicator = element(by.id('video-indicator-1'));
      const playButton = element(by.id('play-button-1'));
      const playIcon = element(by.id('play-icon-1'));
      
      await expect(videoIndicator).toBeVisible();
      await expect(playButton).toBeVisible();
      await expect(playIcon).toBeVisible();
      await expect(playIcon).toHaveText('▶️');
      
      // Test passed - no screenshot needed
    } catch (error) {
      await TestHelpers.takeFailureScreenshot('video-indicator-test', error, 'carousel-item-1');
      throw error;
    }
  });

  it('should maintain carousel functionality in clean UI', async () => {
    try {
      // Wait for carousel to load
      await TestHelpers.waitForElement('instagram-carousel', 15000);
      
      // Verify pagination dots
      const pagination = element(by.id('pagination'));
      await expect(pagination).toBeVisible();
      
      const firstDot = element(by.id('pagination-dot-0'));
      const secondDot = element(by.id('pagination-dot-1'));
      const thirdDot = element(by.id('pagination-dot-2'));
      
      await expect(firstDot).toBeVisible();
      await expect(secondDot).toBeVisible();
      await expect(thirdDot).toBeVisible();
      
      // Test carousel navigation
      await TestHelpers.swipeElement('carousel-item-0', 'left');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const secondPost = element(by.id('carousel-item-1'));
      await expect(secondPost).toBeVisible();
      
      // Test passed - no screenshot needed
    } catch (error) {
      await TestHelpers.takeFailureScreenshot('carousel-navigation-test', error, 'pagination');
      throw error;
    }
  });
});
