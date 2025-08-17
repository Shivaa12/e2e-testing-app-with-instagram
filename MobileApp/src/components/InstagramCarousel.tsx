import React, {useRef, useState, useEffect} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Linking,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Carousel from 'react-native-snap-carousel';
import {InstagramPost} from '../services/instagramService';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');
// Perfect Instagram frame proportions (1:1.25 aspect ratio)
const ITEM_WIDTH = Math.min(screenWidth - 32, 320);
const ITEM_HEIGHT = ITEM_WIDTH * 1.25; // Instagram post ratio
const IMAGE_HEIGHT = ITEM_WIDTH; // Square image like Instagram

console.log('📱 Screen dimensions:', { screenWidth, screenHeight, ITEM_WIDTH, ITEM_HEIGHT, IMAGE_HEIGHT });

interface InstagramCarouselProps {
  posts: InstagramPost[];
  loading: boolean;
  error?: string;
  message?: string;
  hideErrors?: boolean;
}

const InstagramCarousel: React.FC<InstagramCarouselProps> = ({
  posts,
  loading,
  error,
  message,
  hideErrors = false,
}) => {
  const carouselRef = useRef<Carousel<InstagramPost>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);

  // Auto-scroll functionality
  useEffect(() => {
    if (!autoScrollEnabled || !posts || posts.length <= 1) return;

    const autoScrollInterval = setInterval(() => {
      if (carouselRef.current) {
        const nextIndex = (activeIndex + 1) % posts.length;
        carouselRef.current.snapToItem(nextIndex);
        setActiveIndex(nextIndex);
      }
    }, 4000); // Change post every 4 seconds

    return () => clearInterval(autoScrollInterval);
  }, [activeIndex, posts, autoScrollEnabled]);

  // Pause auto-scroll when user interacts
  const handleSnapToItem = (index: number) => {
    setActiveIndex(index);
    // Temporarily pause auto-scroll
    setAutoScrollEnabled(false);
    setTimeout(() => setAutoScrollEnabled(true), 10000); // Resume after 10 seconds
  };

  const handleOpenPost = async (permalink: string) => {
    try {
      const supported = await Linking.canOpenURL(permalink);
      if (supported) {
        await Linking.openURL(permalink);
      } else {
        Alert.alert('Error', 'Cannot open this Instagram post');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open Instagram post');
    }
  };

  const renderCarouselItem = ({item, index}: {item: InstagramPost; index: number}) => {
    return (
      <View style={styles.carouselItem} testID={`carousel-item-${index}`}>
        {/* Instagram-like header */}
        <View style={styles.postHeader} testID={`post-header-${index}`}>
          <View style={styles.userInfo}>
            <View style={styles.userAvatar} testID={`user-avatar-${index}`}>
              <Text style={styles.userInitial}>📸</Text>
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.username} testID={`username-${index}`}>instagram_user</Text>
              <Text style={styles.location} testID={`location-${index}`}>📍 Location</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.moreButton} testID={`more-button-${index}`}>
            <Text style={styles.moreButtonText}>•••</Text>
          </TouchableOpacity>
        </View>

        {/* Main image */}
        <View style={styles.imageContainer}>
          <Image
            source={{uri: item.mediaUrl}}
            style={styles.postImage}
            resizeMode="cover"
            testID={`carousel-image-${index}`}
          />
          {item.mediaType === 'VIDEO' && (
            <View style={styles.videoIndicator} testID={`video-indicator-${index}`}>
              <View style={styles.playButton} testID={`play-button-${index}`}>
                <Text style={styles.playIcon} testID={`play-icon-${index}`}>▶️</Text>
              </View>
            </View>
          )}
        </View>

        {/* Action buttons */}
        <View style={styles.actionBar} testID={`action-bar-${index}`}>
          <View style={styles.leftActions}>
            <TouchableOpacity style={styles.actionButton} testID={`like-button-${index}`}>
              <Text style={styles.actionIcon}>❤️</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} testID={`comment-button-${index}`}>
              <Text style={styles.actionIcon}>💬</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} testID={`share-button-${index}`}>
              <Text style={styles.actionIcon}>📤</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.bookmarkButton} testID={`bookmark-button-${index}`}>
            <Text style={styles.actionIcon}>🔖</Text>
          </TouchableOpacity>
        </View>

        {/* Likes count */}
        <View style={styles.likesContainer} testID={`likes-container-${index}`}>
          <Text style={styles.likesText} testID={`likes-text-${index}`}>❤️ 1,234 likes</Text>
        </View>

        {/* Caption */}
        <View style={styles.captionContainer} testID={`caption-container-${index}`}>
          <Text style={styles.caption} numberOfLines={2} testID={`caption-${index}`}>
            <Text style={styles.username}>instagram_user</Text>
            {' '}{item.caption || 'No caption available'}
          </Text>
        </View>

        {/* Comments preview */}
        <View style={styles.commentsPreview} testID={`comments-preview-${index}`}>
          <Text style={styles.commentText} testID={`comment-1-${index}`}>
            <Text style={styles.username}>user1</Text> Nice post! 👍
          </Text>
          <Text style={styles.commentText} testID={`comment-2-${index}`}>
            <Text style={styles.username}>user2</Text> Love this! ❤️
          </Text>
        </View>

        {/* Timestamp and open button */}
        <View style={styles.postFooter} testID={`post-footer-${index}`}>
          <Text style={styles.timestamp} testID={`timestamp-${index}`}>
            {new Date(item.timestamp).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric'
            })}
          </Text>
          
          <TouchableOpacity
            style={styles.openButton}
            testID={`open-button-${index}`}
            onPress={() => handleOpenPost(item.permalink)}>
            <Text style={styles.openButtonText}>Open in Instagram</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Show loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer} testID="instagram-loading">
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText} testID="loading-text">Loading Instagram posts...</Text>
      </View>
    );
  }

  // Show empty state if no posts
  if (!posts || posts.length === 0) {
    return (
      <View style={styles.container} testID="instagram-carousel">
              <View style={styles.header} testID="instagram-feed-header">
        <Text style={styles.title} testID="instagram-feed-title">📸 Instagram Feed</Text>
      </View>
        
        <View style={styles.emptyContainer} testID="instagram-empty">
          <Text style={styles.emptyText} testID="empty-text">📷 Instagram Feed</Text>
          <Text style={styles.emptySubtext} testID="empty-subtext">
            Check back later for new posts
          </Text>
        </View>
      </View>
    );
  }

  // Show the main carousel
  return (
    <View style={styles.container} testID="instagram-carousel">
      <View style={styles.header} testID="instagram-feed-header">
        <Text style={styles.title} testID="instagram-feed-title">📸 Instagram Feed</Text>
      </View>

      {/* Ensure we always have posts to display */}
      {posts && posts.length > 0 ? (
        <>
          <Carousel
            ref={carouselRef}
            data={posts}
            renderItem={renderCarouselItem}
            sliderWidth={screenWidth}
            itemWidth={ITEM_WIDTH}
            onSnapToItem={handleSnapToItem}
            inactiveSlideScale={0.95}
            inactiveSlideOpacity={0.8}
            containerCustomStyle={styles.carousel}
            loop={true}
            autoplay={false}
            enableMomentum={true}
            decelerationRate={Platform.OS === 'ios' ? 0.9 : 0.8}
            removeClippedSubviews={Platform.OS === 'android'}
            initialNumToRender={Math.min(posts.length, 3)}
            maxToRenderPerBatch={Math.min(posts.length, 3)}
            windowSize={Math.min(posts.length, 5)}
            useScrollView={Platform.OS === 'ios'}
          />

          <View style={styles.pagination} testID="pagination">
            {posts.map((_, index) => (
              <View
                key={index}
                testID={`pagination-dot-${index}`}
                style={[
                  styles.paginationDot,
                  index === activeIndex && styles.paginationDotActive,
                ]}
              />
            ))}
          </View>
        </>
      ) : (
        <View style={styles.emptyContainer} testID="instagram-empty">
          <Text style={styles.emptyText} testID="empty-text">📷 No posts available</Text>
          <Text style={styles.emptySubtext} testID="empty-subtext">Please check back later</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    width: '100%',
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: Platform.OS === 'ios' ? 22 : 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Platform.OS === 'ios' ? 15 : 14,
    color: '#666',
    marginBottom: 6,
    textAlign: 'center',
  },
  messageText: {
    fontSize: 13,
    color: '#007AFF',
    fontStyle: 'italic',
    marginBottom: 6,
    textAlign: 'center',
  },
  autoScrollInfo: {
    fontSize: 12,
    color: '#28a745',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  carousel: {
    marginBottom: 20,
    alignSelf: 'center',
    width: '100%',
    height: ITEM_HEIGHT + 100, // Add extra height for content
    backgroundColor: '#f0f0f0', // Debug background
  },
  carouselItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    maxWidth: '100%',
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  userInitial: {
    fontSize: 18,
    color: '#333',
  },
  userDetails: {
    justifyContent: 'center',
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: '#262626',
    marginBottom: 2,
  },
  location: {
    fontSize: 12,
    color: '#8E8E93',
  },
  moreButton: {
    padding: 8,
  },
  moreButtonText: {
    fontSize: 18,
    color: '#262626',
    fontWeight: 'bold',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: IMAGE_HEIGHT,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  postImage: {
    width: '100%',
    height: '100%',
    flex: 1,
    resizeMode: 'cover',
  },
  videoIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  playIcon: {
    fontSize: 28,
    color: '#000',
    marginLeft: 2,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    marginRight: 18,
    padding: 4,
  },
  actionIcon: {
    fontSize: 26,
    color: '#262626',
  },
  bookmarkButton: {
    padding: 4,
  },
  likesContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
  },
  likesText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#262626',
  },
  captionContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  caption: {
    fontSize: 14,
    color: '#262626',
    lineHeight: 20,
  },
  commentsPreview: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
  },
  commentText: {
    fontSize: 13,
    color: '#262626',
    lineHeight: 18,
    marginBottom: 4,
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  timestamp: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '400',
  },
  openButton: {
    backgroundColor: '#0095F6',
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minWidth: 120,
    alignItems: 'center',
    shadowColor: '#0095F6',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  openButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    flexWrap: 'wrap',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#C7C7CC',
    marginHorizontal: 4,
    marginVertical: 2,
  },
  paginationDotActive: {
    backgroundColor: '#0095F6',
    transform: [{scale: 1.2}],
  },
  loadingContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    width: '100%',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    width: '100%',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  configHelp: {
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
    width: '100%',
  },
  configHelpTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  configHelpText: {
    fontSize: 12,
    color: '#333',
    lineHeight: 18,
    textAlign: 'left',
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    width: '100%',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  debugInfo: {
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    marginBottom: 10,
    alignSelf: 'center',
    width: '90%',
  },
  debugText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
});

export default InstagramCarousel;
