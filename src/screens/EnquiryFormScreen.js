import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
  StatusBar,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as MailComposer from 'expo-mail-composer';
import { useBasket } from '../context/BasketContext';
import HamburgerMenu from '../components/HamburgerMenu';

const { width, height } = Dimensions.get('window');

const EnquiryFormScreen = ({ navigation, route }) => {
  const { items, totalItems, getTotalPrice, clearBasket } = useBasket();
  const currentRoute = route?.name || 'EnquiryForm';
  
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    eventAddress: '',
    eventDate: '',
    additionalNotes: '',
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    const { fullName, phoneNumber, email, eventAddress, eventDate } = formData;
    
    if (!fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return false;
    }
    if (!phoneNumber.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return false;
    }
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return false;
    }
    if (!eventAddress.trim()) {
      Alert.alert('Error', 'Please enter your event venue address');
      return false;
    }
    if (!eventDate.trim()) {
      Alert.alert('Error', 'Please enter your event date');
      return false;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }

    return true;
  };

  const generateOrderSummary = () => {
    let orderSummary = '\n--- ORDER SUMMARY ---\n';
    items.forEach((item, index) => {
      orderSummary += `${index + 1}. ${item.name}\n`;
      orderSummary += `   Category: ${item.category}\n`;
      orderSummary += `   Quantity: ${item.quantity} ${item.quantity === 1 ? 'cake' : 'cakes'}\n`;
      orderSummary += `   Price: £${item.price} per cake\n`;
      orderSummary += `   Subtotal: £${item.price * item.quantity}\n\n`;
    });
    orderSummary += `Total Items: ${totalItems} ${totalItems === 1 ? 'cake' : 'cakes'}\n`;
    orderSummary += `Total Products: ${items.length} different ${items.length === 1 ? 'cake' : 'cakes'}\n`;
    orderSummary += `Total Price: £${getTotalPrice()}\n`;
    return orderSummary;
  };

  const handleSubmitEnquiry = async () => {
    if (!validateForm()) return;

    if (items.length === 0) {
      Alert.alert('Error', 'Your basket is empty. Please add items before making an enquiry.');
      return;
    }

    const orderSummary = generateOrderSummary();
    
    const emailBody = `
Dear The Ivory Tier Team,

I would like to make an enquiry about ordering cakes for my upcoming event. Please find my details and order summary below:

CUSTOMER DETAILS:
Full Name: ${formData.fullName}
Phone Number: ${formData.phoneNumber}
Email Address: ${formData.email}
Event Venue Address: ${formData.eventAddress}
Event Date: ${formData.eventDate}

${orderSummary}

${formData.additionalNotes ? `ADDITIONAL NOTES:\n${formData.additionalNotes}\n\n` : ''}
Please contact me to discuss availability, customization options, and delivery arrangements for the above items.

Thank you for your time and I look forward to hearing from you soon.

Best regards,
${formData.fullName}
    `;

    try {
      const isAvailable = await MailComposer.isAvailableAsync();
      
      if (isAvailable) {
        await MailComposer.composeAsync({
          recipients: ['info@theivorytier.com'],
          subject: `Cake Enquiry - ${formData.fullName} (${items.length} ${items.length === 1 ? 'item' : 'items'})`,
          body: emailBody,
        });
        
        // Clear basket and navigate to contact page after sending
        clearBasket();
        navigation.navigate('Contact');
      } else {
        Alert.alert(
          'Email Not Available',
          'Email service is not available on this device. Please contact us directly at info@theivorytier.com',
          [
            {
              text: 'OK',
              onPress: () => {
                clearBasket();
                navigation.navigate('Contact');
              },
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to send enquiry. Please try again or contact us directly.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Contact'),
          },
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B4513" />
      
      {/* Hamburger Menu */}
      <HamburgerMenu navigation={navigation} currentRoute={currentRoute} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <LinearGradient
            colors={['#8B4513', '#D2691E']}
            style={styles.header}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Enquiry Form</Text>
              <Text style={styles.headerSubtitle}>Complete your details</Text>
            </View>
          </LinearGradient>

          {/* Order Summary */}
          <View style={styles.orderSummaryContainer}>
            <Text style={styles.orderSummaryTitle}>Order Summary</Text>
            <View style={styles.orderStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{items.length}</Text>
                <Text style={styles.statLabel}>Cakes</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{totalItems}</Text>
                <Text style={styles.statLabel}>Total Items</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>£{getTotalPrice()}</Text>
                <Text style={styles.statLabel}>Total Price</Text>
              </View>
            </View>
          </View>

          {/* Form Container */}
          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>Your Details</Text>
            <Text style={styles.formSubtitle}>
              Please fill in your information so we can contact you about your order
            </Text>

            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor="#999"
                value={formData.fullName}
                onChangeText={(value) => handleInputChange('fullName', value)}
              />
            </View>

            {/* Phone Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your phone number"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={formData.phoneNumber}
                onChangeText={(value) => handleInputChange('phoneNumber', value)}
              />
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your email address"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
              />
            </View>

            {/* Event Address */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Event Venue Address *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter the venue address for your event"
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
                value={formData.eventAddress}
                onChangeText={(value) => handleInputChange('eventAddress', value)}
              />
            </View>

            {/* Event Date */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Event Date *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 25th December 2025"
                placeholderTextColor="#999"
                value={formData.eventDate}
                onChangeText={(value) => handleInputChange('eventDate', value)}
              />
            </View>

            {/* Additional Notes */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Additional Notes (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Any special requests or customization details..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
                value={formData.additionalNotes}
                onChangeText={(value) => handleInputChange('additionalNotes', value)}
              />
            </View>

            {/* Required Fields Note */}
            <Text style={styles.requiredNote}>* Required fields</Text>
          </View>

          {/* Submit Button */}
          <View style={styles.submitButtonContainer}>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmitEnquiry}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#8B4513', '#D2691E']}
                style={styles.submitButtonGradient}
              >
                <Ionicons name="send" size={20} color="#FFFFFF" />
                <Text style={styles.submitButtonText}>SUBMIT ENQUIRY</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F0',
  },
  keyboardAvoid: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 25,
    paddingTop: 40,
    paddingLeft: 80,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    right: 20,
    top: 40,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  orderSummaryContainer: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 15,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  orderSummaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  orderStats: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#DDD',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 15,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  formSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#FAFAFA',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  requiredNote: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 10,
  },
  submitButtonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  submitButton: {
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 10,
    letterSpacing: 1,
  },
});

export default EnquiryFormScreen;
