import React from 'react';
import {render, fireEvent, waitFor} from '@testing-library/react-native';
import {Linking, Dimensions, ScaledSize} from 'react-native';
import InstagramCarousel from '../InstagramCarousel';
import {InstagramPost} from '../../services/instagramService';

// Mock Dimensions
const mockDimensions: ScaledSize = {
  width: 375,
  height: 667,
  scale: 1,
  fontScale: 1,
};
jest.spyOn(Dimensions, 'get').mockReturnValue(mockDimensions);

// Mock react-native-snap-carousel
jest.mock('react-native-snap-carousel', () => {
  const React = require('react');
  const {View, Text, TouchableOpacity} = require('react-native');
  
  return {
    __esModule: true,
    default: React.forwardRef(({data, renderItem, onSnapToItem, sliderWidth, itemWidth}: any, ref: any) => {
      const [activeIndex, setActiveIndex] = React.useState(0);
      
      React.useImperativeHandle(ref, () => ({
        snapToItem: (index: number) => setActiveIndex(index),
      }));
      
      return (
        <View testID="carousel" style={{width: sliderWidth}}>
          {data.map((item: any, index: number) => (
            <TouchableOpacity
              key={item.id}
              testID={`carousel-item-${index}`}
              style={{width: itemWidth}}
              onPress={() => {
                setActiveIndex(index);
                onSnapToItem?.(index);
              }}>
              {renderItem({item, index})}
            </TouchableOpacity>
          ))}
        </View>
      );
    }),
  };
});

// Mock react-native with minimal required modules
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    Dimensions: {
      get: jest.fn(() => mockDimensions),
    },
    Linking: {
      canOpenURL: jest.fn(),
      openURL: jest.fn(),
    },
    Platform: {
      OS: 'ios',
    },
  };
});

const mockPosts: InstagramPost[] = [
  {
    id: '1',
    caption: 'Test post 1 with a longer caption to test the new Instagram-like layout',
    mediaUrl: 'https://example.com/image1.jpg',
    permalink: 'https://instagram.com/p/test1',
    thumbnailUrl: 'https://example.com/thumb1.jpg',
    mediaType: 'IMAGE',
    timestamp: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    caption: 'Test post 2 with video content',
    mediaUrl: 'https://example.com/image2.jpg',
    permalink: 'https://instagram.com/p/test2',
    thumbnailUrl: 'https://example.com/thumb2.jpg',
    mediaType: 'VIDEO',
    timestamp: '2024-01-02T00:00:00Z',
  },
];

describe('InstagramCarousel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render loading state', () => {
    const {getByText} = render(
      <InstagramCarousel posts={[]} loading={true} />
    );

    expect(getByText('Loading Instagram posts...')).toBeTruthy();
  });

  it('should render error state', () => {
    const errorMessage = 'Failed to fetch posts';
    const {getByText} = render(
      <InstagramCarousel posts={[]} loading={false} error={errorMessage} />
    );

    expect(getByText(`⚠️ ${errorMessage}`)).toBeTruthy();
    expect(getByText('Please check your connection and try again')).toBeTruthy();
  });

  it('should render empty state', () => {
    const {getByText} = render(
      <InstagramCarousel posts={[]} loading={false} />
    );

    expect(getByText('📷 No Instagram posts available')).toBeTruthy();
    expect(getByText('Check back later for new posts')).toBeTruthy();
  });

  it('should render posts correctly with Instagram-like structure', () => {
    const {getByText, getByTestId} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    expect(getByText('📸 Instagram Feed')).toBeTruthy();
    expect(getByText('2 recent posts')).toBeTruthy();
    expect(getByTestId('carousel')).toBeTruthy();
    expect(getByTestId('carousel-item-0')).toBeTruthy();
    expect(getByTestId('carousel-item-1')).toBeTruthy();
  });

  it('should render single post correctly', () => {
    const {getByText} = render(
      <InstagramCarousel posts={[mockPosts[0]]} loading={false} />
    );

    expect(getByText('1 recent post')).toBeTruthy();
  });

  it('should display Instagram-like elements', () => {
    const {getByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    // Check for Instagram-like elements
    expect(getByText('instagram_user')).toBeTruthy();
    expect(getByText('📍 Location')).toBeTruthy();
    expect(getByText('❤️ 1,234 likes')).toBeTruthy();
    expect(getByText('user1')).toBeTruthy();
    expect(getByText('user2')).toBeTruthy();
  });

  it('should display post captions with username', () => {
    const {getByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    expect(getByText(/instagram_user Test post 1/)).toBeTruthy();
    expect(getByText(/instagram_user Test post 2/)).toBeTruthy();
  });

  it('should display video indicator for video posts', () => {
    const {getByText} = render(
      <InstagramCarousel posts={[mockPosts[1]]} loading={false} />
    );

    expect(getByText('▶️')).toBeTruthy();
  });

  it('should display action buttons', () => {
    const {getByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    expect(getByText('❤️')).toBeTruthy();
    expect(getByText('💬')).toBeTruthy();
    expect(getByText('📤')).toBeTruthy();
    expect(getByText('🔖')).toBeTruthy();
  });

  it('should handle opening Instagram post', async () => {
    const mockCanOpenURL = Linking.canOpenURL as jest.MockedFunction<typeof Linking.canOpenURL>;
    const mockOpenURL = Linking.openURL as jest.MockedFunction<typeof Linking.openURL>;
    
    mockCanOpenURL.mockResolvedValue(true);
    mockOpenURL.mockResolvedValue(undefined);

    const {getByText} = render(
      <InstagramCarousel posts={[mockPosts[0]]} loading={false} />
    );

    const openButton = getByText('Open in Instagram');
    fireEvent.press(openButton);

    await waitFor(() => {
      expect(mockCanOpenURL).toHaveBeenCalledWith(mockPosts[0].permalink);
      expect(mockOpenURL).toHaveBeenCalledWith(mockPosts[0].permalink);
    });
  });

  it('should handle unsupported URL', async () => {
    const mockCanOpenURL = Linking.canOpenURL as jest.MockedFunction<typeof Linking.canOpenURL>;
    const mockOpenURL = Linking.openURL as jest.MockedFunction<typeof Linking.openURL>;
    
    mockCanOpenURL.mockResolvedValue(false);

    const {getByText} = render(
      <InstagramCarousel posts={[mockPosts[0]]} loading={false} />
    );

    const openButton = getByText('Open in Instagram');
    fireEvent.press(openButton);

    await waitFor(() => {
      expect(mockCanOpenURL).toHaveBeenCalledWith(mockPosts[0].permalink);
      expect(mockOpenURL).not.toHaveBeenCalled();
    });
  });

  it('should handle URL opening error', async () => {
    const mockCanOpenURL = Linking.canOpenURL as jest.MockedFunction<typeof Linking.canOpenURL>;
    const mockOpenURL = Linking.openURL as jest.MockedFunction<typeof Linking.openURL>;
    
    mockCanOpenURL.mockResolvedValue(true);
    mockOpenURL.mockRejectedValue(new Error('Failed to open URL'));

    const {getByText} = render(
      <InstagramCarousel posts={[mockPosts[0]]} loading={false} />
    );

    const openButton = getByText('Open in Instagram');
    fireEvent.press(openButton);

    await waitFor(() => {
      expect(mockCanOpenURL).toHaveBeenCalledWith(mockPosts[0].permalink);
      expect(mockOpenURL).toHaveBeenCalledWith(mockPosts[0].permalink);
    });
  });

  it('should display formatted timestamp', () => {
    const {getByText} = render(
      <InstagramCarousel posts={[mockPosts[0]]} loading={false} />
    );

    // Check for Instagram-style timestamp format
    const timestampElement = getByText(/Jan 1/);
    expect(timestampElement).toBeTruthy();
  });

  it('should handle posts without captions', () => {
    const postWithoutCaption = {
      ...mockPosts[0],
      caption: '',
    };

    const {getByText} = render(
      <InstagramCarousel posts={[postWithoutCaption]} loading={false} />
    );

    expect(getByText('No caption available')).toBeTruthy();
  });

  it('should handle hideErrors prop correctly', () => {
    const {getByText, queryByText} = render(
      <InstagramCarousel 
        posts={[]} 
        loading={false} 
        error="Test error"
        hideErrors={true} 
      />
    );

    // Should show empty state instead of error when hideErrors is true
    expect(queryByText('⚠️ Test error')).toBeFalsy();
    expect(getByText('📷 Instagram Feed')).toBeTruthy();
    expect(getByText('Check back later for new posts')).toBeTruthy();
  });

  it('should display auto-scroll information', () => {
    const {getByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    expect(getByText(/🔄 Auto-scrolling enabled/)).toBeTruthy();
  });

  it('should render Instagram-like header elements', () => {
    const {getByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    expect(getByText('📸')).toBeTruthy(); // User avatar
    expect(getByText('•••')).toBeTruthy(); // More button
  });
});
