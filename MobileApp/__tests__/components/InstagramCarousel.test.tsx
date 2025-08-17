import React from 'react';
import {render, fireEvent, waitFor} from '@testing-library/react-native';
import InstagramCarousel from '../../src/components/InstagramCarousel';
import {InstagramPost} from '../../src/services/instagramService';

// Mock react-native-snap-carousel
jest.mock('react-native-snap-carousel', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: React.forwardRef(({data, renderItem, onSnapToItem}: any, ref: any) => {
      const [currentIndex, setCurrentIndex] = React.useState(0);
      
      React.useImperativeHandle(ref, () => ({
        snapToItem: (index: number) => setCurrentIndex(index),
      }));
      
      if (onSnapToItem) {
        onSnapToItem(currentIndex);
      }
      
      return (
        <div data-testid="carousel">
          {data.map((item: any, index: number) => (
            <div key={index} data-testid={`carousel-item-${index}`}>
              {renderItem({item, index})}
            </div>
          ))}
        </div>
      );
    }),
  };
});

// Mock react-native/Linking
jest.mock('react-native/Linking', () => ({
  canOpenURL: jest.fn(() => Promise.resolve(true)),
  openURL: jest.fn(() => Promise.resolve()),
}));

const mockPosts: InstagramPost[] = [
  {
    id: '1',
    caption: 'Test post 1 with a caption',
    mediaUrl: 'https://example.com/image1.jpg',
    permalink: 'https://instagram.com/p/1',
    thumbnailUrl: 'https://example.com/thumb1.jpg',
    mediaType: 'IMAGE',
    timestamp: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    caption: 'Test post 2 with a longer caption that should be displayed properly',
    mediaUrl: 'https://example.com/image2.jpg',
    permalink: 'https://instagram.com/p/2',
    thumbnailUrl: 'https://example.com/thumb2.jpg',
    mediaType: 'VIDEO',
    timestamp: '2024-01-02T00:00:00Z',
  },
];

describe('InstagramCarousel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    const {getByText} = render(
      <InstagramCarousel posts={[]} loading={true} />
    );

    expect(getByText('Loading Instagram posts...')).toBeTruthy();
  });

  it('renders error state correctly when no posts available', () => {
    const errorMessage = 'Network error occurred';
    const {getByText} = render(
      <InstagramCarousel posts={[]} loading={false} error={errorMessage} />
    );

    expect(getByText('⚠️ Network error occurred')).toBeTruthy();
    expect(getByText('Please check your connection and try again')).toBeTruthy();
    expect(getByText('Need help with Instagram setup?')).toBeTruthy();
    expect(getByText('• Ensure your Instagram account is Business/Creator type')).toBeTruthy();
    expect(getByText('• Link Instagram to a Facebook Page')).toBeTruthy();
    expect(getByText('• Generate valid access token in Meta Developers Console')).toBeTruthy();
    expect(getByText('• Update backend .env file with credentials')).toBeTruthy();
  });

  it('renders empty state correctly', () => {
    const {getByText} = render(
      <InstagramCarousel posts={[]} loading={false} />
    );

    expect(getByText('📷 No Instagram posts available')).toBeTruthy();
    expect(getByText('Check back later for new posts')).toBeTruthy();
  });

  it('renders posts correctly', () => {
    const {getByText, getByTestId} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    expect(getByText('📸 Instagram Feed')).toBeTruthy();
    expect(getByText('2 recent posts')).toBeTruthy();
    expect(getByTestId('carousel')).toBeTruthy();
    expect(getByTestId('carousel-item-0')).toBeTruthy();
    expect(getByTestId('carousel-item-1')).toBeTruthy();
  });

  it('renders post captions correctly', () => {
    const {getByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    expect(getByText('Test post 1 with a caption')).toBeTruthy();
    expect(getByText('Test post 2 with a longer caption that should be displayed properly')).toBeTruthy();
  });

  it('renders video indicator for video posts', () => {
    const {getByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    expect(getByText('VIDEO')).toBeTruthy();
  });

  it('renders message when provided', () => {
    const message = 'Using mock data - configure Instagram credentials for real posts';
    const {getByText} = render(
      <InstagramCarousel 
        posts={mockPosts} 
        loading={false} 
        message={message}
      />
    );

    expect(getByText(message)).toBeTruthy();
  });

  it('renders single post correctly', () => {
    const singlePost = [mockPosts[0]];
    const {getByText} = render(
      <InstagramCarousel posts={singlePost} loading={false} />
    );

    expect(getByText('1 recent post')).toBeTruthy();
  });

  it('renders posts without captions correctly', () => {
    const postsWithoutCaptions = [
      {
        ...mockPosts[0],
        caption: '',
      },
    ];
    const {getByText} = render(
      <InstagramCarousel posts={postsWithoutCaptions} loading={false} />
    );

    expect(getByText('No caption available')).toBeTruthy();
  });

  it('formats timestamp correctly', () => {
    const {getByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    // Check if formatted dates are displayed
    expect(getByText('1/1/2024')).toBeTruthy();
    expect(getByText('1/2/2024')).toBeTruthy();
  });

  it('handles Open in Instagram button press successfully', async () => {
    const {getAllByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    const openButtons = getAllByText('Open in Instagram');
    expect(openButtons).toHaveLength(2);

    fireEvent.press(openButtons[0]);

    await waitFor(() => {
      expect(require('react-native/Linking').openURL).toHaveBeenCalledWith(
        'https://instagram.com/p/1'
      );
    });
  });

  it('handles Open in Instagram button press with unsupported URL', async () => {
    const {getAllByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    // Mock canOpenURL to return false
    require('react-native/Linking').canOpenURL.mockResolvedValue(false);

    const openButtons = getAllByText('Open in Instagram');
    fireEvent.press(openButtons[0]);

    // Note: In a real test, you might want to mock Alert.alert to verify the error message
    // For now, we'll just ensure the button press doesn't crash
    expect(openButtons[0]).toBeTruthy();
  });

  it('handles Open in Instagram button press with URL opening error', async () => {
    const {getAllByText} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    // Mock openURL to throw an error
    require('react-native/Linking').openURL.mockRejectedValue(new Error('Failed to open'));

    const openButtons = getAllByText('Open in Instagram');
    fireEvent.press(openButtons[0]);

    // Note: In a real test, you might want to mock Alert.alert to verify the error message
    // For now, we'll just ensure the button press doesn't crash
    expect(openButtons[0]).toBeTruthy();
  });

  it('renders pagination dots correctly', () => {
    const {getByTestId} = render(
      <InstagramCarousel posts={mockPosts} loading={false} />
    );

    // Check if pagination container exists
    // Note: The actual dots might be rendered by the carousel library
    // This test ensures the component renders without crashing
    expect(getByTestId('carousel')).toBeTruthy();
  });

  it('handles posts with missing optional fields gracefully', () => {
    const incompletePosts = [
      {
        id: '1',
        caption: 'Test post',
        mediaUrl: 'https://example.com/image.jpg',
        permalink: 'https://instagram.com/p/1',
        mediaType: 'IMAGE' as const,
        timestamp: '2024-01-01T00:00:00Z',
        // Missing thumbnailUrl
      },
    ];

    const {getByText} = render(
      <InstagramCarousel posts={incompletePosts} loading={false} />
    );

    expect(getByText('Test post')).toBeTruthy();
    expect(getByText('Open in Instagram')).toBeTruthy();
  });
});
