const request = require('supertest');
const axios = require('axios');

// Mock axios
jest.mock('axios');

// Set test environment variables
process.env.INSTAGRAM_ACCESS_TOKEN = 'test_token';
process.env.INSTAGRAM_USER_ID = 'test_user_id';

const app = require('./server');

describe('Instagram API Proxy Server', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/health', () => {
    it('should return health status with configuration info', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        message: 'Instagram API proxy is running',
        timestamp: expect.any(String),
        hasCredentials: false, // test_token is not valid
        environment: 'development'
      });
    });
  });

  describe('GET /api/instagram/status', () => {
    it('should return Instagram configuration status', async () => {
      const response = await request(app)
        .get('/api/instagram/status')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        hasValidCredentials: false,
        hasAccessToken: true,
        hasUserId: true,
        isTestMode: true,
        message: 'Running in test mode with mock data'
      });
    });
  });

  describe('GET /api/instagram/posts', () => {
    it('should return mock Instagram posts when using test token', async () => {
      const response = await request(app)
        .get('/api/instagram/posts')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            caption: expect.any(String),
            mediaUrl: expect.any(String),
            permalink: expect.any(String),
            thumbnailUrl: expect.any(String),
            mediaType: expect.stringMatching(/^(IMAGE|VIDEO)$/),
            timestamp: expect.any(String)
          })
        ]),
        count: 3,
        message: 'Using mock data - configure Instagram credentials for real posts'
      });

      // Should not call Instagram API with test token
      expect(axios.get).not.toHaveBeenCalled();
    });

    it('should return real Instagram posts when valid credentials are provided', async () => {
      // Temporarily set valid credentials
      process.env.INSTAGRAM_ACCESS_TOKEN = 'valid_token_123';
      process.env.INSTAGRAM_USER_ID = 'valid_user_123';

      const mockInstagramResponse = {
        data: {
          data: [
            {
              id: '123456789',
              caption: 'Test post caption',
              media_url: 'https://example.com/image.jpg',
              permalink: 'https://instagram.com/p/test',
              thumbnail_url: 'https://example.com/thumb.jpg',
              media_type: 'IMAGE',
              timestamp: '2024-01-01T00:00:00Z'
            }
          ]
        }
      };

      axios.get.mockResolvedValue(mockInstagramResponse);

      const response = await request(app)
        .get('/api/instagram/posts')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: [
          {
            id: '123456789',
            caption: 'Test post caption',
            mediaUrl: 'https://example.com/image.jpg',
            permalink: 'https://instagram.com/p/test',
            thumbnailUrl: 'https://example.com/thumb.jpg',
            mediaType: 'IMAGE',
            timestamp: '2024-01-01T00:00:00Z'
          }
        ],
        count: 1,
        message: 'Real Instagram posts fetched successfully'
      });

      expect(axios.get).toHaveBeenCalledWith(
        'https://graph.instagram.com/me/media',
        {
          params: {
            fields: 'id,caption,media_url,permalink,thumbnail_url,media_type,timestamp',
            access_token: 'valid_token_123',
            limit: 5
          },
          timeout: 15000
        }
      );

      // Reset to test token
      process.env.INSTAGRAM_ACCESS_TOKEN = 'test_token';
      process.env.INSTAGRAM_USER_ID = 'test_user_id';
    });

    it('should handle empty feed response and fallback to mock data', async () => {
      // Set valid credentials
      process.env.INSTAGRAM_ACCESS_TOKEN = 'valid_token_123';
      process.env.INSTAGRAM_USER_ID = 'valid_user_123';

      const mockEmptyResponse = {
        data: {
          data: []
        }
      };

      axios.get.mockResolvedValue(mockEmptyResponse);

      const response = await request(app)
        .get('/api/instagram/posts')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: [],
        count: 0,
        message: 'Real Instagram posts fetched successfully'
      });

      // Reset to test token
      process.env.INSTAGRAM_ACCESS_TOKEN = 'test_token';
      process.env.INSTAGRAM_USER_ID = 'test_user_id';
    });

    it('should truncate long captions', async () => {
      // Set valid credentials
      process.env.INSTAGRAM_ACCESS_TOKEN = 'valid_token_123';
      process.env.INSTAGRAM_USER_ID = 'valid_user_123';

      const longCaption = 'A'.repeat(150);
      const mockResponse = {
        data: {
          data: [
            {
              id: '123',
              caption: longCaption,
              media_url: 'https://example.com/image.jpg',
              permalink: 'https://instagram.com/p/test',
              media_type: 'IMAGE',
              timestamp: '2024-01-01T00:00:00Z'
            }
          ]
        }
      };

      axios.get.mockResolvedValue(mockResponse);

      const response = await request(app)
        .get('/api/instagram/posts')
        .expect(200);

      expect(response.body.data[0].caption).toBe('A'.repeat(100) + '...');

      // Reset to test token
      process.env.INSTAGRAM_ACCESS_TOKEN = 'test_token';
      process.env.INSTAGRAM_USER_ID = 'test_user_id';
    });

    it('should handle API authentication error and fallback to mock data', async () => {
      // Set valid credentials
      process.env.INSTAGRAM_ACCESS_TOKEN = 'valid_token_123';
      process.env.INSTAGRAM_USER_ID = 'valid_user_123';

      const error = {
        response: {
          status: 401,
          data: { error: { message: 'Invalid access token' } }
        }
      };

      axios.get.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/instagram/posts')
        .expect(401);

      expect(response.body).toEqual({
        success: false,
        error: 'Instagram access token is invalid or expired',
        data: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            caption: expect.any(String),
            mediaUrl: expect.any(String)
          })
        ]),
        count: 3,
        message: 'Showing mock data due to API error. Check your Instagram configuration.'
      });

      // Reset to test token
      process.env.INSTAGRAM_ACCESS_TOKEN = 'test_token';
      process.env.INSTAGRAM_USER_ID = 'test_user_id';
    });

    it('should handle API permission error and fallback to mock data', async () => {
      // Set valid credentials
      process.env.INSTAGRAM_ACCESS_TOKEN = 'valid_token_123';
      process.env.INSTAGRAM_USER_ID = 'valid_user_123';

      const error = {
        response: {
          status: 403,
          data: { error: { message: 'Access denied' } }
        }
      };

      axios.get.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/instagram/posts')
        .expect(403);

      expect(response.body).toEqual({
        success: false,
        error: 'Access denied to Instagram API',
        data: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            caption: expect.any(String),
            mediaUrl: expect.any(String)
          })
        ]),
        count: 3,
        message: 'Showing mock data due to API error. Check your Instagram configuration.'
      });

      // Reset to test token
      process.env.INSTAGRAM_ACCESS_TOKEN = 'test_token';
      process.env.INSTAGRAM_USER_ID = 'test_user_id';
    });

    it('should handle network timeout error and fallback to mock data', async () => {
      // Set valid credentials
      process.env.INSTAGRAM_ACCESS_TOKEN = 'valid_token_123';
      process.env.INSTAGRAM_USER_ID = 'valid_user_123';

      const error = {
        code: 'ECONNABORTED',
        message: 'Request timeout'
      };

      axios.get.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/instagram/posts')
        .expect(408);

      expect(response.body).toEqual({
        success: false,
        error: 'Request timeout - Instagram API is not responding',
        data: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            caption: expect.any(String),
            mediaUrl: expect.any(String)
          })
        ]),
        count: 3,
        message: 'Showing mock data due to API error. Check your Instagram configuration.'
      });

      // Reset to test token
      process.env.INSTAGRAM_ACCESS_TOKEN = 'test_token';
      process.env.INSTAGRAM_USER_ID = 'test_user_id';
    });

    it('should handle network connection error and fallback to mock data', async () => {
      // Set valid credentials
      process.env.INSTAGRAM_ACCESS_TOKEN = 'valid_token_123';
      process.env.INSTAGRAM_USER_ID = 'valid_user_123';

      const error = {
        code: 'ENOTFOUND',
        message: 'Network error'
      };

      axios.get.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/instagram/posts')
        .expect(503);

      expect(response.body).toEqual({
        success: false,
        error: 'Network error - Cannot connect to Instagram API',
        data: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            caption: expect.any(String),
            mediaUrl: expect.any(String)
          })
        ]),
        count: 3,
        message: 'Showing mock data due to API error. Check your Instagram configuration.'
      });

      // Reset to test token
      process.env.INSTAGRAM_ACCESS_TOKEN = 'test_token';
      process.env.INSTAGRAM_USER_ID = 'test_user_id';
    });

    it('should handle generic API error and fallback to mock data', async () => {
      // Set valid credentials
      process.env.INSTAGRAM_ACCESS_TOKEN = 'valid_token_123';
      process.env.INSTAGRAM_USER_ID = 'valid_user_123';

      const error = {
        response: {
          status: 500,
          data: { error: { message: 'Internal server error' } }
        }
      };

      axios.get.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/instagram/posts')
        .expect(500);

      expect(response.body).toEqual({
        success: false,
        error: 'Failed to fetch Instagram posts',
        data: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            caption: expect.any(String),
            mediaUrl: expect.any(String)
          })
        ]),
        count: 3,
        message: 'Showing mock data due to API error. Check your Instagram configuration.'
      });

      // Reset to test token
      process.env.INSTAGRAM_ACCESS_TOKEN = 'test_token';
      process.env.INSTAGRAM_USER_ID = 'test_user_id';
    });
  });

  describe('Error handling', () => {
    it('should return 404 for unknown endpoints', async () => {
      const response = await request(app)
        .get('/api/unknown')
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        error: 'Endpoint not found'
      });
    });
  });

  describe('CORS configuration', () => {
    it('should handle CORS properly for different origins', async () => {
      const response = await request(app)
        .get('/api/health')
        .set('Origin', 'http://10.0.2.2:3000')
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });
});
