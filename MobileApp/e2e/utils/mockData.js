/**
 * Mock data for E2E tests
 */

// Mock user credentials
const mockUsers = {
  valid: {
    username: 'testuser',
    password: 'password123',
    email: 'test@example.com'
  },
  invalid: {
    username: 'invaliduser',
    password: 'wrongpassword',
    email: 'invalid@example.com'
  },
  newUser: {
    username: 'newuser',
    password: 'newpassword123',
    email: 'new@example.com'
  }
};

// Mock Instagram posts
const mockInstagramPosts = [
  {
    id: 'mock_post_1',
    caption: 'This is a beautiful mock Instagram post for testing purposes. It contains enough text to test caption display and truncation.',
    mediaUrl: 'https://via.placeholder.com/400x400/FF6B6B/FFFFFF?text=Mock+Post+1',
    permalink: 'https://instagram.com/p/mock1',
    thumbnailUrl: 'https://via.placeholder.com/400x400/FF6B6B/FFFFFF?text=Mock+Post+1',
    mediaType: 'IMAGE',
    timestamp: new Date().toISOString()
  },
  {
    id: 'mock_post_2',
    caption: 'Another mock post to test the carousel functionality. This one has different content and styling.',
    mediaUrl: 'https://via.placeholder.com/400x400/4ECDC4/FFFFFF?text=Mock+Post+2',
    permalink: 'https://instagram.com/p/mock2',
    thumbnailUrl: 'https://via.placeholder.com/400x400/4ECDC4/FFFFFF?text=Mock+Post+2',
    mediaType: 'VIDEO',
    timestamp: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'mock_post_3',
    caption: 'Third mock post demonstrating various features like video indicators, action buttons, and user interactions.',
    mediaUrl: 'https://via.placeholder.com/400x400/45B7D1/FFFFFF?text=Mock+Post+3',
    permalink: 'https://instagram.com/p/mock3',
    thumbnailUrl: 'https://via.placeholder.com/400x400/45B7D1/FFFFFF?text=Mock+Post+3',
    mediaType: 'IMAGE',
    timestamp: new Date(Date.now() - 172800000).toISOString()
  }
];

// Mock API responses
const mockApiResponses = {
  login: {
    success: {
      status: 200,
      data: {
        success: true,
        token: 'mock_jwt_token_12345',
        user: {
          id: 'user_123',
          username: 'testuser',
          email: 'test@example.com',
          profile: {
            avatar: 'https://via.placeholder.com/100x100/007AFF/FFFFFF?text=U',
            bio: 'Test user bio'
          }
        }
      }
    },
    failure: {
      status: 401,
      data: {
        success: false,
        error: 'Invalid credentials',
        message: 'Username or password is incorrect'
      }
    }
  },
  instagramPosts: {
    success: {
      status: 200,
      data: {
        success: true,
        data: mockInstagramPosts,
        count: mockInstagramPosts.length,
        message: 'Instagram posts loaded successfully'
      }
    },
    failure: {
      status: 500,
      data: {
        success: false,
        error: 'Internal server error',
        message: 'Failed to fetch Instagram posts'
      }
    }
  },
  profile: {
    success: {
      status: 200,
      data: {
        success: true,
        user: {
          id: 'user_123',
          username: 'testuser',
          email: 'test@example.com',
          profile: {
            avatar: 'https://via.placeholder.com/100x100/007AFF/FFFFFF?text=U',
            bio: 'Test user bio',
            followers: 150,
            following: 200,
            posts: 25
          }
        }
      }
    }
  }
};

// Mock form data
const mockFormData = {
  profile: {
    username: 'updateduser',
    email: 'updated@example.com',
    bio: 'This is an updated bio for testing purposes.',
    avatar: 'https://via.placeholder.com/100x100/28A745/FFFFFF?text=U'
  },
  settings: {
    notifications: true,
    darkMode: false,
    language: 'en',
    timezone: 'UTC'
  }
};

// Mock navigation states
const mockNavigationState = {
  home: {
    routeName: 'Home',
    params: {},
    index: 0
  },
  profile: {
    routeName: 'Profile',
    params: { userId: 'user_123' },
    index: 1
  },
  settings: {
    routeName: 'Settings',
    params: {},
    index: 2
  },
  about: {
    routeName: 'About',
    params: {},
    index: 3
  }
};

// Mock error messages
const mockErrorMessages = {
  network: 'Network error - Please check your connection and try again',
  server: 'Server error - Something went wrong on our end',
  validation: 'Please check your input and try again',
  unauthorized: 'You are not authorized to perform this action',
  notFound: 'The requested resource was not found',
  timeout: 'Request timed out - Please try again'
};

// Mock success messages
const mockSuccessMessages = {
  login: 'Login successful! Welcome back.',
  logout: 'You have been logged out successfully.',
  profileUpdate: 'Profile updated successfully!',
  settingsUpdate: 'Settings saved successfully!',
  postCreated: 'Post created successfully!',
  postDeleted: 'Post deleted successfully!'
};

// Mock loading states
const mockLoadingStates = {
  initial: false,
  loading: true,
  success: false,
  error: false
};

// Mock pagination data
const mockPagination = {
  page: 1,
  limit: 10,
  total: 100,
  hasNext: true,
  hasPrev: false
};

// Mock search results
const mockSearchResults = {
  users: [
    { id: 'user_1', username: 'user1', avatar: 'https://via.placeholder.com/50x50/FF6B6B/FFFFFF?text=1' },
    { id: 'user_2', username: 'user2', avatar: 'https://via.placeholder.com/50x50/4ECDC4/FFFFFF?text=2' },
    { id: 'user_3', username: 'user3', avatar: 'https://via.placeholder.com/50x50/45B7D1/FFFFFF?text=3' }
  ],
  posts: [
    { id: 'post_1', caption: 'Search result post 1', mediaUrl: 'https://via.placeholder.com/200x200/FF6B6B/FFFFFF?text=S1' },
    { id: 'post_2', caption: 'Search result post 2', mediaUrl: 'https://via.placeholder.com/200x200/4ECDC4/FFFFFF?text=S2' }
  ]
};

module.exports = {
  mockUsers,
  mockInstagramPosts,
  mockApiResponses,
  mockFormData,
  mockNavigationState,
  mockErrorMessages,
  mockSuccessMessages,
  mockLoadingStates,
  mockPagination,
  mockSearchResults
};
