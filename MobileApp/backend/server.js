const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enhanced CORS configuration
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://10.0.2.2:3000',
    'http://localhost:8081',
    'http://localhost:19006', // Expo development
    'http://192.168.1.100:8081', // Local network
    'http://192.168.1.101:8081',
    'http://192.168.1.102:8081',
    'http://192.168.1.103:8081',
    'http://192.168.1.104:8081',
    'http://192.168.1.105:8081',
    'http://192.168.1.106:8081',
    'http://192.168.1.107:8081',
    'http://192.168.1.108:8081',
    'http://192.168.1.109:8081',
    'http://192.168.1.110:8081'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'User-Agent'],
  optionsSuccessStatus: 200
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

const INSTAGRAM_API_URL = 'https://graph.instagram.com/me/media';
const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const USER_ID = process.env.INSTAGRAM_USER_ID;

// Enhanced mock data with exactly 5 posts
const MOCK_INSTAGRAM_DATA = [
  {
    id: 'mock_1',
    caption: 'Welcome to our Instagram feed! This is a sample post to demonstrate the carousel functionality.',
    media_url: 'https://picsum.photos/400/400?random=1',
    permalink: 'https://instagram.com/p/mock1',
    thumbnail_url: 'https://picsum.photos/400/400?random=1',
    media_type: 'IMAGE',
    timestamp: new Date().toISOString()
  },
  {
    id: 'mock_2',
    caption: 'Another sample post showing how the carousel handles multiple posts with different content.',
    media_url: 'https://picsum.photos/400/400?random=2',
    permalink: 'https://instagram.com/p/mock2',
    thumbnail_url: 'https://picsum.photos/400/400?random=2',
    media_type: 'VIDEO',
    timestamp: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'mock_3',
    caption: 'This post demonstrates the caption truncation feature for longer text content.',
    media_url: 'https://picsum.photos/400/400?random=3',
    permalink: 'https://instagram.com/p/mock3',
    thumbnail_url: 'https://picsum.photos/400/400?random=3',
    media_type: 'IMAGE',
    timestamp: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: 'mock_4',
    caption: 'Fourth post showcasing the expanded carousel with more content variety.',
    media_url: 'https://picsum.photos/400/400?random=4',
    permalink: 'https://instagram.com/p/mock4',
    thumbnail_url: 'https://picsum.photos/400/400?random=4',
    media_type: 'IMAGE',
    timestamp: new Date(Date.now() - 259200000).toISOString()
  },
  {
    id: 'mock_5',
    caption: 'Fifth and final post completing the full 5-post carousel experience.',
    media_url: 'https://picsum.photos/400/400?random=5',
    permalink: 'https://instagram.com/p/mock5',
    thumbnail_url: 'https://picsum.photos/400/400?random=5',
    media_type: 'VIDEO',
    timestamp: new Date(Date.now() - 345600000).toISOString()
  }
];

app.get('/api/instagram/posts', async (req, res) => {
  try {
    console.log('📸 Instagram posts request received');
    console.log('🔑 Token available:', !!ACCESS_TOKEN);
    console.log('👤 User ID available:', !!USER_ID);

    if (!ACCESS_TOKEN || !USER_ID || ACCESS_TOKEN === 'test_token') {
      console.log('⚠️ Using mock Instagram data - no valid credentials configured');
      const mockPosts = MOCK_INSTAGRAM_DATA.map(post => ({
        id: post.id,
        caption: post.caption ? post.caption.substring(0, 100) + (post.caption.length > 100 ? '...' : '') : '',
        mediaUrl: post.media_url,
        permalink: post.permalink,
        thumbnailUrl: post.thumbnail_url || post.media_url,
        mediaType: post.media_type,
        timestamp: post.timestamp
      }));
      return res.json({
        success: true,
        data: mockPosts,
        count: mockPosts.length,
        message: 'Using mock data - configure Instagram credentials for real posts'
      });
    }

    console.log('🌐 Fetching real Instagram posts...');
    const response = await axios.get(INSTAGRAM_API_URL, {
      params: {
        fields: 'id,caption,media_url,permalink,thumbnail_url,media_type,timestamp',
        access_token: ACCESS_TOKEN,
        limit: 5 // Ensure exactly 5 posts
      },
      timeout: 20000, // 20 second timeout
      headers: {
        'User-Agent': 'Instagram-API-Proxy/1.0.0'
      }
    });

    console.log('✅ Instagram API response received:', {
      status: response.status,
      dataCount: response.data?.data?.length || 0
    });

    // Ensure we get exactly 5 posts, truncating or padding as needed
    let posts = response.data.data || [];
    if (posts.length > 5) {
      posts = posts.slice(0, 5);
    } else if (posts.length < 5) {
      // Pad with mock data if we don't have enough real posts
      const neededPosts = 5 - posts.length;
      const mockPosts = MOCK_INSTAGRAM_DATA.slice(0, neededPosts);
      posts = [...posts, ...mockPosts];
    }

    const formattedPosts = posts.map(post => ({
      id: post.id,
      caption: post.caption ? post.caption.substring(0, 100) + (post.caption.length > 100 ? '...' : '') : '',
      mediaUrl: post.media_url,
      permalink: post.permalink,
      thumbnailUrl: post.thumbnail_url || post.media_url,
      mediaType: post.media_type,
      timestamp: post.timestamp
    }));

    res.json({
      success: true,
      data: formattedPosts,
      count: formattedPosts.length,
      message: 'Instagram posts fetched successfully'
    });

  } catch (error) {
    console.error('❌ Instagram API Error:', {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data
    });

    let errorMessage = 'Failed to fetch Instagram posts';
    let statusCode = 500;

    if (error.response?.status === 401) {
      errorMessage = 'Instagram access token is invalid or expired';
      statusCode = 401;
    } else if (error.response?.status === 403) {
      errorMessage = 'Access denied to Instagram API';
      statusCode = 403;
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timeout - Instagram API is not responding';
      statusCode = 408;
    } else if (error.code === 'ENOTFOUND') {
      errorMessage = 'Network error - Cannot connect to Instagram API';
      statusCode = 503;
    } else if (error.code === 'ECONNREFUSED') {
      errorMessage = 'Connection refused - Instagram API is not accessible';
      statusCode = 503;
    }

    console.log('🔄 Falling back to mock data due to API error');
    const mockPosts = MOCK_INSTAGRAM_DATA.map(post => ({
      id: post.id,
      caption: post.caption ? post.caption.substring(0, 100) + (post.caption.length > 100 ? '...' : '') : '',
      mediaUrl: post.media_url,
      permalink: post.permalink,
      thumbnailUrl: post.thumbnail_url || post.media_url,
      mediaType: post.media_type,
      timestamp: post.timestamp
    }));

    res.status(statusCode).json({
      success: false,
      error: errorMessage,
      data: mockPosts, // Fallback data
      count: mockPosts.length,
      message: 'Showing mock data due to API error. Check your Instagram configuration.'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  console.log('🏥 Health check request received');
  res.json({
    success: true,
    message: 'Instagram API proxy is running',
    timestamp: new Date().toISOString(),
    hasCredentials: !!(ACCESS_TOKEN && USER_ID && ACCESS_TOKEN !== 'test_token'),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    uptime: process.uptime()
  });
});

// Instagram configuration status endpoint
app.get('/api/instagram/status', (req, res) => {
  console.log('📊 Instagram status request received');
  res.json({
    success: true,
    hasValidCredentials: !!(ACCESS_TOKEN && USER_ID && ACCESS_TOKEN !== 'test_token'),
    hasAccessToken: !!ACCESS_TOKEN,
    hasUserId: !!USER_ID,
    isTestMode: ACCESS_TOKEN === 'test_token',
    message: ACCESS_TOKEN === 'test_token'
      ? 'Running in test mode with mock data'
      : 'Real Instagram API configured',
    tokenLength: ACCESS_TOKEN ? ACCESS_TOKEN.length : 0,
    lastChecked: new Date().toISOString()
  });
});

// Test endpoint for debugging
app.get('/api/test', (req, res) => {
  console.log('🧪 Test endpoint request received');
  res.json({
    success: true,
    message: 'Backend server is working correctly',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    cors: 'enabled',
    endpoints: [
      '/api/health',
      '/api/instagram/status',
      '/api/instagram/posts',
      '/api/test'
    ]
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server Error:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method
  });
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: error.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log('❌ 404 - Endpoint not found:', req.originalUrl);
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    availableEndpoints: [
      '/api/health',
      '/api/instagram/status',
      '/api/instagram/posts',
      '/api/test'
    ]
  });
});

app.listen(PORT, () => {
  console.log('🚀 Instagram API Proxy Server started successfully!');
  console.log(`📍 Server running on port ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📸 Instagram posts: http://localhost:${PORT}/api/instagram/posts`);
  console.log(`📊 Instagram status: http://localhost:${PORT}/api/instagram/status`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/api/test`);

  if (!ACCESS_TOKEN || ACCESS_TOKEN === 'test_token') {
    console.log('⚠️  Running with mock data - configure Instagram credentials for real posts');
    console.log('📝 Set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_USER_ID in .env file');
  } else {
    console.log('✅ Instagram API configured with real credentials');
  }

  console.log('🌐 CORS enabled for multiple origins');
  console.log('📱 Ready to serve React Native app requests');
});

module.exports = app;
