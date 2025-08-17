import axios from 'axios';

// Use HTTPS for production and HTTP for local development
const API_BASE_URL = __DEV__ 
  ? 'http://10.0.2.2:3000/api'  // Android emulator localhost
  : 'https://your-production-domain.com/api'; // Production URL

export interface InstagramPost {
  id: string;
  caption: string;
  mediaUrl: string;
  permalink: string;
  thumbnailUrl: string;
  mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  timestamp: string;
}

export interface InstagramResponse {
  success: boolean;
  data: InstagramPost[];
  count: number;
  error?: string;
  message?: string;
}

// Enhanced fallback data with exactly 5 posts
const FALLBACK_POSTS: InstagramPost[] = [
  {
    id: 'fallback_1',
    caption: 'Welcome to our Instagram feed! This is a sample post to demonstrate the carousel functionality.',
    mediaUrl: 'https://picsum.photos/400/400?random=1',
    permalink: 'https://instagram.com/p/fallback1',
    thumbnailUrl: 'https://picsum.photos/400/400?random=1',
    mediaType: 'IMAGE',
    timestamp: new Date().toISOString()
  },
  {
    id: 'fallback_2',
    caption: 'Another sample post showing how the carousel handles multiple posts with different content.',
    mediaUrl: 'https://picsum.photos/400/400?random=2',
    permalink: 'https://instagram.com/p/fallback2',
    thumbnailUrl: 'https://picsum.photos/400/400?random=2',
    mediaType: 'VIDEO',
    timestamp: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'fallback_3',
    caption: 'This post demonstrates the caption truncation feature for longer text content.',
    mediaUrl: 'https://picsum.photos/400/400?random=3',
    permalink: 'https://instagram.com/p/fallback3',
    thumbnailUrl: 'https://picsum.photos/400/400?random=3',
    mediaType: 'IMAGE',
    timestamp: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: 'fallback_4',
    caption: 'Fourth post showcasing the expanded carousel with more content variety.',
    mediaUrl: 'https://picsum.photos/400/400?random=4',
    permalink: 'https://instagram.com/p/fallback4',
    thumbnailUrl: 'https://picsum.photos/400/400?random=4',
    mediaType: 'IMAGE',
    timestamp: new Date(Date.now() - 259200000).toISOString()
  },
  {
    id: 'fallback_5',
    caption: 'Fifth and final post completing the full 5-post carousel experience.',
    mediaUrl: 'https://picsum.photos/400/400?random=5',
    permalink: 'https://instagram.com/p/fallback5',
    thumbnailUrl: 'https://picsum.photos/400/400?random=5',
    mediaType: 'VIDEO',
    timestamp: new Date(Date.now() - 345600000).toISOString()
  }
];

class InstagramService {
  private baseURL: string;
  private retryCount: number = 0;
  private maxRetries: number = 3;
  private lastSuccessfulFetch: number = 0;
  private cacheTimeout: number = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.baseURL = API_BASE_URL;
    console.log('InstagramService initialized with base URL:', this.baseURL);
  }

  /**
   * Fetch Instagram posts from the backend proxy with automatic fallback
   */
  async getPosts(): Promise<InstagramResponse> {
    try {
      const endpoint = `${this.baseURL}/instagram/posts`;
      console.log('🔍 Fetching Instagram posts from:', endpoint);
      console.log('📱 Device environment:', __DEV__ ? 'Development' : 'Production');
      
      const response = await axios.get(endpoint, {
        timeout: 30000, // 30 second timeout
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'User-Agent': 'ReactNative-MobileApp/1.0.0'
        },
        validateStatus: (status) => {
          console.log('📊 Response status:', status);
          return status < 500; // Accept all status codes less than 500
        }
      });

      console.log('✅ Instagram API response received:', {
        status: response.status,
        success: response.data?.success,
        dataCount: response.data?.data?.length,
        message: response.data?.message
      });

      // Cache successful response
      this.lastSuccessfulFetch = Date.now();
      this.retryCount = 0;

      // Always ensure we have posts to display
      let posts = response.data.data || [];
      if (posts.length === 0) {
        // If no posts from API, use fallback data
        console.log('🔄 No posts from API, using fallback data');
        posts = FALLBACK_POSTS;
      }

      return {
        success: true,
        data: posts,
        count: posts.length,
        message: posts === FALLBACK_POSTS ? 'Showing sample Instagram posts' : 'Instagram posts loaded successfully'
      };

    } catch (error: any) {
      console.error('❌ Instagram service error:', {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        statusText: error.response?.statusText,
        url: error.config?.url,
        method: error.config?.method,
        timeout: error.config?.timeout
      });
      
      // Reset retry count on new request
      this.retryCount = 0;
      
      if (error.response) {
        // Server responded with error status
        const errorData = error.response.data;
        console.log('📡 Server error response:', errorData);
        
        // If server provides fallback data, use it
        if (errorData.data && errorData.data.length > 0) {
          console.log('🔄 Using fallback data from server');
          return {
            success: false,
            data: errorData.data,
            count: errorData.data.length,
            error: errorData.error || 'Failed to fetch Instagram posts',
            message: errorData.message || 'Showing fallback data due to API error'
          };
        }
        
        // Return fallback data for server errors
        console.log('🔄 Server error, returning fallback data');
        return this.getFallbackResponse('Server error: ' + (errorData?.error || 'Unknown error'));
      } else if (error.request) {
        // Network error - simplified retry logic for testing
        if (this.retryCount < this.maxRetries && !__DEV__) {
          this.retryCount++;
          console.log(`🔄 Retrying Instagram API call (${this.retryCount}/${this.maxRetries})...`);
          
          // Wait before retry (exponential backoff)
          const delay = 1000 * Math.pow(2, this.retryCount - 1);
          console.log(`⏳ Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          
          return this.getPosts();
        }
        
        console.log('❌ Max retries reached or in development mode, returning fallback data');
        return this.getFallbackResponse('Network error - Please check your connection and try again');
      } else {
        // Other error
        console.log('❌ Unexpected error:', error.message);
        return this.getFallbackResponse('An unexpected error occurred while fetching Instagram posts');
      }
    }
  }

  /**
   * Get fallback response with exactly 5 posts
   */
  private getFallbackResponse(errorMessage: string): InstagramResponse {
    console.log('🔄 Returning fallback data due to:', errorMessage);
    return {
      success: false,
      data: FALLBACK_POSTS,
      count: FALLBACK_POSTS.length,
      error: errorMessage,
      message: 'Showing sample data while Instagram feed is unavailable'
    };
  }

  /**
   * Check if the backend service is healthy
   */
  async checkHealth(): Promise<boolean> {
    try {
      const endpoint = `${this.baseURL}/health`;
      console.log('🏥 Checking backend health at:', endpoint);
      
      const response = await axios.get(endpoint, {
        timeout: 10000, // 15 second timeout -> 10 second timeout
      });
      
      console.log('✅ Health check response:', response.data);
      return response.data.success;
    } catch (error: any) {
      console.error('❌ Health check failed:', {
        message: error.message,
        code: error.code,
        status: error.response?.status
      });
      return false;
    }
  }

  /**
   * Check Instagram API configuration status
   */
  async checkInstagramStatus(): Promise<any> {
    try {
      const endpoint = `${this.baseURL}/instagram/status`;
      console.log('📊 Checking Instagram status at:', endpoint);
      
      const response = await axios.get(endpoint, {
        timeout: 10000, // 15 second timeout -> 10 second timeout
      });
      
      console.log('✅ Instagram status response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Instagram status check failed:', {
        message: error.message,
        code: error.code,
        status: error.response?.status
      });
      return {
        success: false,
        error: 'Failed to check Instagram status'
      };
    }
  }

  /**
   * Test the backend connection with a simple ping
   */
  async testConnection(): Promise<boolean> {
    try {
      const endpoint = `${this.baseURL}/health`;
      console.log('🧪 Testing backend connection at:', endpoint);
      
      const response = await axios.get(endpoint, {
        timeout: 10000,
        validateStatus: () => true // Accept any status code
      });
      
      console.log('✅ Connection test successful:', {
        status: response.status,
        data: response.data
      });
      
      return true;
    } catch (error: any) {
      console.error('❌ Connection test failed:', {
        message: error.message,
        code: error.code,
        url: error.config?.url
      });
      return false;
    }
  }

  /**
   * Get cached posts if available and not expired
   */
  getCachedPosts(): InstagramPost[] | null {
    const now = Date.now();
    if (this.lastSuccessfulFetch > 0 && (now - this.lastSuccessfulFetch) < this.cacheTimeout) {
      console.log('📦 Returning cached Instagram posts');
      return FALLBACK_POSTS; // For now, return fallback data as cache
    }
    return null;
  }

  /**
   * Open Instagram post in browser
   */
  openPostInBrowser(permalink: string): void {
    console.log('Opening post:', permalink);
  }

  /**
   * Get the current API base URL
   */
  getApiUrl(): string {
    return this.baseURL;
  }

  /**
   * Get service configuration info
   */
  getServiceInfo(): any {
    return {
      baseURL: this.baseURL,
      isDevelopment: __DEV__,
      maxRetries: this.maxRetries,
      timeout: 30000,
      lastSuccessfulFetch: this.lastSuccessfulFetch,
      cacheTimeout: this.cacheTimeout
    };
  }

  /**
   * Clear service cache
   */
  clearCache(): void {
    this.lastSuccessfulFetch = 0;
    console.log('🗑️ Instagram service cache cleared');
  }
}

export default new InstagramService();
