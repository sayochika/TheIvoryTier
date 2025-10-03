import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
  Dimensions,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import HamburgerMenu from '../components/HamburgerMenu';

const { width } = Dimensions.get('window');

const ContactScreen = ({ navigation, route }) => {
  const currentRoute = route?.name || 'Contact';
  const handlePhoneCall = () => {
    const phoneNumber = '07877013003';
    Linking.openURL(`tel:${phoneNumber}`).catch(() => {
      Alert.alert('Error', 'Unable to make phone call');
    });
  };

  const handleEmailPress = () => {
    const email = 'sayochika@gmail.com';
    Linking.openURL(`mailto:${email}`).catch(() => {
      Alert.alert('Error', 'Unable to open email client');
    });
  };

  const handleInstagramPress = () => {
    const instagramUrl = 'https://www.instagram.com/sunkanm1?igsh=bzMyOHlvZTM3ZDRu';
    Linking.openURL(instagramUrl).catch(() => {
      Alert.alert('Error', 'Unable to open Instagram');
    });
  };

  const handleBackToHome = () => {
    navigation.navigate('Home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B4513" />
      
      {/* Hamburger Menu */}
      <HamburgerMenu navigation={navigation} currentRoute={currentRoute} />
      
      {/* Header */}
      <LinearGradient
        colors={['#8B4513', '#D2691E']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Contact Us</Text>
        <Text style={styles.headerSubtitle}>We're here to help you</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Success Message */}
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Text style={styles.checkMark}>✓</Text>
          </View>
          <Text style={styles.successTitle}>Enquiry Sent Successfully!</Text>
          <Text style={styles.successMessage}>
            Thank you for your interest in The Ivory Tier cakes. Your enquiry has been received.
          </Text>
        </View>

        {/* Contact Information */}
        <View style={styles.contactContainer}>
          <Text style={styles.contactTitle}>Get In Touch</Text>
          <Text style={styles.contactDescription}>
            We aim to call you back within the hour but you can also call us to discuss using the information provided below:
          </Text>

          {/* Phone Contact */}
          <TouchableOpacity 
            style={styles.contactItem}
            onPress={handlePhoneCall}
            activeOpacity={0.7}
          >
            <View style={styles.contactIcon}>
              <Text style={styles.iconText}>📞</Text>
            </View>
            <View style={styles.contactDetails}>
              <Text style={styles.contactLabel}>Phone Number</Text>
              <Text style={styles.contactValue}>07877013003</Text>
              <Text style={styles.contactAction}>Tap to call</Text>
            </View>
          </TouchableOpacity>

          {/* Email Contact */}
          <TouchableOpacity 
            style={styles.contactItem}
            onPress={handleEmailPress}
            activeOpacity={0.7}
          >
            <View style={styles.contactIcon}>
              <Text style={styles.iconText}>✉️</Text>
            </View>
            <View style={styles.contactDetails}>
              <Text style={styles.contactLabel}>Email Address</Text>
              <Text style={styles.contactValue}>sayochika@gmail.com</Text>
              <Text style={styles.contactAction}>Tap to email</Text>
            </View>
          </TouchableOpacity>

          {/* Instagram Contact */}
          <TouchableOpacity 
            style={styles.contactItem}
            onPress={handleInstagramPress}
            activeOpacity={0.7}
          >
            <View style={styles.contactIcon}>
              <Image 
                source={require('../assets/images/instagram-logo.png')} 
                style={styles.instagramIcon}
              />
            </View>
            <View style={styles.contactDetails}>
              <Text style={styles.contactLabel}>Instagram Page</Text>
              <Text style={styles.contactValue}>@sunkanm1</Text>
              <Text style={styles.contactAction}>Tap to visit</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Business Hours */}
        <View style={styles.hoursContainer}>
          <Text style={styles.hoursTitle}>Business Hours</Text>
          <View style={styles.hoursItem}>
            <Text style={styles.hoursDay}>Monday - Friday</Text>
            <Text style={styles.hoursTime}>9:00 AM - 6:00 PM</Text>
          </View>
          <View style={styles.hoursItem}>
            <Text style={styles.hoursDay}>Saturday</Text>
            <Text style={styles.hoursTime}>10:00 AM - 4:00 PM</Text>
          </View>
          <View style={styles.hoursItem}>
            <Text style={styles.hoursDay}>Sunday</Text>
            <Text style={styles.hoursTime}>Closed</Text>
          </View>
        </View>

        {/* Back to Home Button */}
        <TouchableOpacity
          style={styles.homeButton}
          onPress={handleBackToHome}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#8B4513', '#D2691E']}
            style={styles.homeButtonGradient}
          >
            <Text style={styles.homeButtonText}>BACK TO HOME</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 25,
    paddingTop: 40,
    paddingLeft: 80, // Space for hamburger menu
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.9,
  },
  scrollContent: {
    padding: 20,
  },
  successContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    marginBottom: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  successIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  checkMark: {
    fontSize: 30,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  successTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  contactContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  contactDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 25,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  contactIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  iconText: {
    fontSize: 20,
  },
  instagramIcon: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  contactDetails: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  contactAction: {
    fontSize: 12,
    color: '#8B4513',
    fontStyle: 'italic',
  },
  hoursContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  hoursTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  hoursItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  hoursDay: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  hoursTime: {
    fontSize: 14,
    color: '#666',
  },
  homeButton: {
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginTop: 10,
  },
  homeButtonGradient: {
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
});

export default ContactScreen;
