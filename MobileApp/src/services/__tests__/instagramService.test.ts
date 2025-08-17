import axios from 'axios';
import instagramService, {InstagramPost} from '../instagramService';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('InstagramService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getPosts', () => {
    it('should return posts on successful API response', async () => {
      const mockPosts: InstagramPost[] = [
        {
          id: '1',
          caption: 'Test post',
          mediaUrl: 'https://example.com/image.jpg',
          permalink: 'https://instagram.com/p/test',
          thumbnailUrl: 'https://example.com/thumb.jpg',
          mediaType: 'IMAGE',
          timestamp: '2024-01-01T00:00:00Z',
        },
      ];

      const mockResponse = {
        data: {
          success: true,
          data: mockPosts,
          count: 1,
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await instagramService.getPosts();

      expect(result).toEqual({
        success: true,
        data: mockPosts,
        count: 1,
      });

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://10.0.2.2:3000/api/instagram/posts',
        {
          timeout: 30000,
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'User-Agent': 'ReactNative-MobileApp/1.0.0'
          },
          validateStatus: expect.any(Function)
        }
      );
    });

    it('should handle API error response with fallback data', async () => {
      const mockFallbackPosts: InstagramPost[] = [
        {
          id: 'fallback_1',
          caption: 'Fallback post',
          mediaUrl: 'https://example.com/fallback.jpg',
          permalink: 'https://instagram.com/p/fallback',
          thumbnailUrl: 'https://example.com/fallback.jpg',
          mediaType: 'IMAGE',
          timestamp: '2024-01-01T00:00:00Z',
        },
      ];

      const errorResponse = {
        response: {
          data: {
            success: false,
            data: mockFallbackPosts,
            error: 'Invalid access token',
          },
        },
      };

      mockedAxios.get.mockRejectedValue(errorResponse);

      const result = await instagramService.getPosts();

      expect(result).toEqual({
        success: false,
        data: mockFallbackPosts,
        count: 1,
        error: 'Invalid access token',
        message: 'Showing fallback data due to API error'
      });
    });

    it('should handle API error response without fallback data', async () => {
      const errorResponse = {
        response: {
          data: {
            success: false,
            error: 'Invalid access token',
          },
        },
      };

      mockedAxios.get.mockRejectedValue(errorResponse);

      const result = await instagramService.getPosts();

      expect(result).toEqual({
        success: false,
        data: [],
        count: 0,
        error: 'Server error: Invalid access token',
        message: 'No posts available due to server error'
      });
    });

    it('should handle network error and retry before failing', async () => {
      const networkError = {
        request: {},
        message: 'Network Error',
      };

      mockedAxios.get.mockRejectedValue(networkError);

      const result = await instagramService.getPosts();

      // Should return fallback data after network error
      expect(result.success).toBe(false);
      expect(result.data.length).toBeGreaterThan(0);
      expect(result.error).toContain('Network error');
    }, 10000); // Increase timeout to 10 seconds

    it('should handle unexpected error', async () => {
      const genericError = new Error('Unexpected error');

      mockedAxios.get.mockRejectedValue(genericError);

      const result = await instagramService.getPosts();

      expect(result.success).toBe(false);
      expect(result.data.length).toBeGreaterThan(0);
      expect(result.error).toContain('unexpected error');
    });

    it('should reset retry count on new requests', async () => {
      const networkError = {
        request: {},
        message: 'Network Error',
      };

      mockedAxios.get.mockRejectedValue(networkError);

      // First call
      await instagramService.getPosts();
      
      // Second call should reset retry count
      const result = await instagramService.getPosts();
      
      expect(result.success).toBe(false);
      expect(result.data.length).toBeGreaterThan(0);
    }, 10000); // Increase timeout to 10 seconds
  });

  describe('checkHealth', () => {
    it('should return true on successful health check', async () => {
      const mockResponse = {
        data: {
          success: true,
          message: 'Instagram API proxy is running',
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await instagramService.checkHealth();

      expect(result).toBe(true);
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://10.0.2.2:3000/api/health',
        {
          timeout: 10000,
        }
      );
    });

    it('should return false on health check failure', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Health check failed'));

      const result = await instagramService.checkHealth();

      expect(result).toBe(false);
    });
  });

  describe('checkInstagramStatus', () => {
    it('should return Instagram status when successful', async () => {
      const mockResponse = {
        data: {
          success: true,
          hasValidCredentials: true,
          hasAccessToken: true,
          hasUserId: true,
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await instagramService.checkInstagramStatus();

      expect(result).toEqual(mockResponse.data);
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://10.0.2.2:3000/api/instagram/status',
        {
          timeout: 10000,
        }
      );
    });

    it('should return error on status check failure', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Status check failed'));

      const result = await instagramService.checkInstagramStatus();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to check Instagram status');
    });
  });

  describe('openPostInBrowser', () => {
    it('should log the permalink', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const permalink = 'https://instagram.com/p/test';

      instagramService.openPostInBrowser(permalink);

      expect(consoleSpy).toHaveBeenCalledWith('Opening post:', permalink);
      consoleSpy.mockRestore();
    });
  });
});
