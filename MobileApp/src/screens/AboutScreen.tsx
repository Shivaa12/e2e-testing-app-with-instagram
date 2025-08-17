import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Linking, Alert} from 'react-native';

const AboutScreen = () => {
  const handleOpenLink = async () => {
    const url = 'https://reactnative.dev';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open this URL');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open URL');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.aboutCard}>
        <Text style={styles.appTitle}>Mobile App</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
        
        <Text style={styles.description}>
          This is a sample React Native mobile application built with modern development practices. 
          It demonstrates a clean, modular architecture with functional components and React Hooks.
        </Text>
        
        <Text style={styles.description}>
          The app features a complete authentication flow, bottom tab navigation, and responsive 
          UI components. It's designed to be easily extensible and maintainable for future development.
        </Text>
      </View>

      <View style={styles.featuresCard}>
        <Text style={styles.sectionTitle}>Features</Text>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>• User Authentication & Login</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>• Bottom Tab Navigation</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>• Responsive UI Design</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>• Settings Management</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>• Profile Management</Text>
        </View>
      </View>

      <View style={styles.techCard}>
        <Text style={styles.sectionTitle}>Built With</Text>
        <Text style={styles.techText}>React Native 0.73.4</Text>
        <Text style={styles.techText}>TypeScript</Text>
        <Text style={styles.techText}>React Hooks</Text>
        <Text style={styles.techText}>Modern JavaScript (ES6+)</Text>
      </View>

      <TouchableOpacity style={styles.linkButton} onPress={handleOpenLink}>
        <Text style={styles.linkButtonText}>Visit React Native Docs</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2024 Mobile App. All rights reserved.</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  aboutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  version: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 16,
  },
  featuresCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  featureItem: {
    marginBottom: 8,
  },
  featureText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  techCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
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
  techText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  linkButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  linkButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 'auto',
  },
  footerText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default AboutScreen;
