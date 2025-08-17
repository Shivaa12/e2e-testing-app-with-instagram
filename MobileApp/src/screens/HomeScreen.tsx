import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, RefreshControl} from 'react-native';
import InstagramCarousel from '../components/InstagramCarousel';
import instagramService, {InstagramPost} from '../services/instagramService';

// Sample Instagram posts to ensure carousel always has content
const SAMPLE_POSTS: InstagramPost[] = [
  {
    id: 'sample_1',
    caption: 'Welcome to our Instagram feed! This is a beautiful sample post to demonstrate the carousel functionality.',
    mediaUrl: 'https://via.placeholder.com/400x400/FF6B6B/FFFFFF?text=Sample+Post+1',
    permalink: 'https://instagram.com/p/sample1',
    thumbnailUrl: 'https://via.placeholder.com/400x400/FF6B6B/FFFFFF?text=Sample+Post+1',
    mediaType: 'IMAGE',
    timestamp: new Date().toISOString()
  },
  {
    id: 'sample_2',
    caption: 'Another amazing post showing how the carousel handles multiple posts with different content and styling.',
    mediaUrl: 'https://via.placeholder.com/400x400/4ECDC4/FFFFFF?text=Sample+Post+2',
    permalink: 'https://instagram.com/p/sample2',
    thumbnailUrl: 'https://via.placeholder.com/400x400/4ECDC4/FFFFFF?text=Sample+Post+2',
    mediaType: 'VIDEO',
    timestamp: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'sample_3',
    caption: 'Third post demonstrating the perfect Instagram-like layout with professional styling and smooth animations.',
    mediaUrl: 'https://via.placeholder.com/400x400/45B7D1/FFFFFF?text=Sample+Post+3',
    permalink: 'https://instagram.com/p/sample3',
    thumbnailUrl: 'https://via.placeholder.com/400x400/45B7D1/FFFFFF?text=Sample+Post+3',
    mediaType: 'IMAGE',
    timestamp: new Date(Date.now() - 172800000).toISOString()
  }
];

const HomeScreen = () => {
  const [instagramPosts, setInstagramPosts] = useState<InstagramPost[]>(SAMPLE_POSTS);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleSampleAction = () => {
    Alert.alert('Action', 'Sample button pressed! You can add your custom action here.');
  };

  const fetchInstagramPosts = async () => {
    try {
      setLoading(true);
      
      // Silently attempt to fetch Instagram posts
      const response = await instagramService.getPosts();
      
      console.log('📱 Instagram response:', {
        success: response.success,
        count: response.count,
        hasData: !!response.data,
        dataLength: response.data?.length || 0,
        message: response.message
      });
      
      // Always set posts - either from API or fallback
      if (response.data && response.data.length > 0) {
        setInstagramPosts(response.data);
        console.log('✅ Instagram posts loaded:', response.data.length);
      } else {
        // If still no posts, use sample posts
        setInstagramPosts(SAMPLE_POSTS);
        console.log('⚠️ Using sample Instagram posts');
      }
    } catch (err) {
      console.error('❌ Error fetching Instagram posts:', err);
      // Use sample posts on error
      setInstagramPosts(SAMPLE_POSTS);
      console.log('🔄 Using sample posts due to error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchInstagramPosts();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchInstagramPosts();
  }, []);

  return (
    <ScrollView 
      style={styles.container} 
      testID="home-screen"
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeTitle}>Welcome Back! 👋</Text>
        <Text style={styles.welcomeMessage}>
          This is your home dashboard. Here you can view your recent activity, 
          quick actions, and important updates. Feel free to explore the other 
          sections using the tabs below.
        </Text>
        
        <TouchableOpacity style={styles.sampleButton} onPress={handleSampleAction}>
          <Text style={styles.sampleButtonText}>Get Started</Text>
        </TouchableOpacity>
      </View>

      {/* Instagram Carousel - Only visible content */}
      <InstagramCarousel
        posts={instagramPosts}
        loading={loading}
        // Hide all error states and backend information from user
        hideErrors={true}
      />
      
      {/* Debug info */}
      {__DEV__ && (
        <View style={styles.debugContainer}>
          <Text style={styles.debugText}>
            Debug: {instagramPosts.length} posts, Loading: {loading.toString()}
          </Text>
        </View>
      )}

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>12</Text>
          <Text style={styles.statLabel}>Tasks</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>5</Text>
          <Text style={styles.statLabel}>Messages</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>3</Text>
          <Text style={styles.statLabel}>Updates</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  welcomeMessage: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 20,
  },
  sampleButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    alignSelf: 'center',
  },
  sampleButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  debugContainer: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  debugText: {
    fontSize: 12,
    color: '#333',
  },
});

export default HomeScreen;
