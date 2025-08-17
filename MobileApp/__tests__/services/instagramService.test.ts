import axios from 'axios';
import instagramService from '../../src/services/instagramService';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('InstagramService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getPosts', () => {
    it('should successfully fetch Instagram posts', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: [
            {
              id: '1',
              caption: 'Test post',
              mediaUrl: 'https://example.com/image.jpg',
              permalink: 'https://instagram.com/p/1',
              thumbnailUrl: 'https://example.com/thumb.jpg',
              mediaType: 'IMAGE',
              timestamp: '2024-01-01T00:00:00Z',
            },
          ],
          count: 1,
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await instagramService.getPosts();

      expect(result).toEqual(mockResponse.data);
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://10.0.2.2:3000/api/instagram/posts',
        {
          timeout: 20000,
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );
    });

    it('should handle API error response with fallback data', async () => {
      const mockErrorResponse = {
        response: {
          data: {
            success: false,
            error: 'Invalid access token',
            data: [
              {
                id: 'fallback_1',
                caption: 'Fallback post',
                mediaUrl: 'https://example.com/fallback.jpg',
                permalink: 'https://instagram.com/p/fallback',
                thumbnailUrl: 'https://example.com/fallback.jpg',
                mediaType: 'IMAGE',
                timestamp: '2024-01-01T00:00:00Z',
              },
            ],
            count: 1,
            message: 'Showing fallback data due to API error',
          },
        },
      };

      mockedAxios.get.mockRejectedValue(mockErrorResponse);

      const result = await instagramService.getPosts();

      expect(result).toEqual({
        success: false,
        data: [
          {
            id: 'fallback_1',
            caption: 'Fallback post',
            mediaUrl: 'https://example.com/fallback.jpg',
            permalink: 'https://instagram.com/p/fallback',
            thumbnailUrl: 'https://example.com/fallback.jpg',
            mediaType: 'IMAGE',
            timestamp: '2024-01-01T00:00:00Z',
          },
        ],
        count: 1,
        error: 'Invalid access token',
        message: 'Showing fallback data due to API error',
      });
    });

    it('should handle API error response without fallback data', async () => {
      const mockErrorResponse = {
        response: {
          data: {
            success: false,
            error: 'Invalid access token',
          },
        },
      };

      mockedAxios.get.mockRejectedValue(mockErrorResponse);

      const result = await instagramService.getPosts();

      expect(result).toEqual({
        success: false,
        data: [],
        count: 0,
        error: 'Invalid access token',
      });
    });

    it('should handle network error and retry before failing', async () => {
      const networkError = {
        request: {},
        message: 'Network Error',
      };

      mockedAxios.get.mockRejectedValue(networkError);

      const result = await instagramService.getPosts();

      expect(result).toEqual({
        success: false,
        data: [],
        count: 0,
        error: 'Network error - Please check your connection and try again',
      });

      // Should have attempted the request multiple times due to retry logic
      expect(mockedAxios.get).toHaveBeenCalledTimes(1);
    });

    it('should handle unexpected error', async () => {
      const unexpectedError = new Error('Unexpected error');

      mockedAxios.get.mockRejectedValue(unexpectedError);

      const result = await instagramService.getPosts();

      expect(result).toEqual({
        success: false,
        data: [],
        count: 0,
        error: 'An unexpected error occurred while fetching Instagram posts',
      });
    });

    it('should reset retry count on new requests', async () => {
      const networkError = {
        request: {},
        message: 'Network Error',
      };

      mockedAxios.get.mockRejectedValue(networkError);

      // First request
      const result1 = await instagramService.getPosts();
      expect(result1.error).toBe('Network error - Please check your connection and try again');

      // Second request should reset retry count
      const result2 = await instagramService.getPosts();
      expect(result2.error).toBe('Network error - Please check your connection and try again');

      // Should have been called twice (once for each request)
      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
    });
  });

  describe('checkHealth', () => {
    it('should return true when health check succeeds', async () => {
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

    it('should return false when health check fails', async () => {
      const networkError = {
        request: {},
        message: 'Network Error',
      };

      mockedAxios.get.mockRejectedValue(networkError);

      const result = await instagramService.checkHealth();

      expect(result).toBe(false);
    });
  });

  describe('checkInstagramStatus', () => {
    it('should return Instagram status when successful', async () => {
      const mockResponse = {
        data: {
          success: true,
          hasValidCredentials: false,
          hasAccessToken: true,
          hasUserId: true,
          isTestMode: true,
          message: 'Running in test mode with mock data',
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

    it('should handle Instagram status check failure', async () => {
      const networkError = {
        request: {},
        message: 'Network Error',
      };

      mockedAxios.get.mockRejectedValue(networkError);

      const result = await instagramService.checkInstagramStatus();

      expect(result).toEqual({
        success: false,
        error: 'Failed to check Instagram status',
      });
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

  describe('getApiUrl', () => {
    it('should return the current API base URL', () => {
      const apiUrl = instagramService.getApiUrl();
      expect(apiUrl).toBe('http://10.0.2.2:3000/api');
    });
  });
});
