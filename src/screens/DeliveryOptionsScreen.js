import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
  StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import UberDirectService from '../services/UberDirectService';
import { useBasket } from '../context/BasketContext';
import HamburgerMenu from '../components/HamburgerMenu';
import appConfig from '../config/appConfig';

const DeliveryOptionsScreen = ({ navigation, route }) => {
  const { items, getTotalPrice, setDeliveryCost, setDeliveryDetails: saveDeliveryDetails } = useBasket();
  const currentRoute = route?.name || 'DeliveryOptions';

  const [loading, setLoading] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [deliveryQuote, setDeliveryQuote] = useState(null);

  const isDemoMode = appConfig.DEMO_MODE || !appConfig.UBER_DIRECT_ENABLED;

  const [deliveryDetails, setDeliveryDetails] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    postcode: '',
    notes: ''
  });

  // Your bakery address (pickup location) - UPDATE WITH YOUR ACTUAL ADDRESS
  const pickupAddress = {
    street_address: '123 Baker Street', // REPLACE WITH YOUR ADDRESS
    city: 'London',
    state: 'England',
    zip_code: 'W1U 6AA',
    country: 'GB',
    phone_number: '+447123456789' // REPLACE WITH YOUR PHONE
  };

  const handleInputChange = (field, value) => {
    setDeliveryDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    const { name, phone, address, city, postcode } = deliveryDetails;
    
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter recipient name');
      return false;
    }
    if (!phone.trim()) {
      Alert.alert('Error', 'Please enter phone number');
      return false;
    }
    if (!address.trim()) {
      Alert.alert('Error', 'Please enter delivery address');
      return false;
    }
    if (!city.trim()) {
      Alert.alert('Error', 'Please enter city');
      return false;
    }
    if (!postcode.trim()) {
      Alert.alert('Error', 'Please enter postcode');
      return false;
    }

    return true;
  };

  const handleGetQuote = async () => {
    if (!validateForm()) return;

    setQuoteLoading(true);

    const dropoffAddress = {
      street_address: deliveryDetails.address,
      city: deliveryDetails.city,
      state: 'England',
      zip_code: deliveryDetails.postcode,
      country: 'GB',
      phone_number: deliveryDetails.phone
    };

    const result = await UberDirectService.getDeliveryQuote(
      pickupAddress,
      dropoffAddress
    );

    setQuoteLoading(false);

    if (result.success) {
      setDeliveryQuote(result.quote);
      
      // Save delivery cost to basket
      const deliveryCostInGBP = result.quote.fee / 100;
      setDeliveryCost(deliveryCostInGBP);
      
      // Save delivery details
      saveDeliveryDetails({
        ...deliveryDetails,
        quote: result.quote,
        pickupAddress,
        dropoffAddress
      });
      
      Alert.alert(
        'Delivery Quote',
        `Estimated delivery fee: £${deliveryCostInGBP.toFixed(2)}\n` +
        `Estimated pickup: ${new Date(result.quote.estimatedPickupTime).toLocaleTimeString()}\n` +
        `Estimated delivery: ${new Date(result.quote.estimatedDropoffTime).toLocaleTimeString()}\n\n` +
        `This delivery cost will be added to your total payment.`,
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert('Error', result.error || 'Failed to get delivery quote. Please check your Uber Direct credentials.');
    }
  };

  const handleConfirmDelivery = async () => {
    if (!deliveryQuote) {
      Alert.alert('Error', 'Please get a delivery quote first');
      return;
    }

    setLoading(true);

    const orderDetails = {
      orderId: `IVT-${Date.now()}`,
      pickupAddress: pickupAddress,
      pickupName: 'The Ivory Tier',
      pickupPhone: pickupAddress.phone_number,
      pickupNotes: 'Fragile cakes - handle with extreme care, keep upright',
      
      dropoffAddress: {
        street_address: deliveryDetails.address,
        city: deliveryDetails.city,
        state: 'England',
        zip_code: deliveryDetails.postcode,
        country: 'GB'
      },
      dropoffName: deliveryDetails.name,
      dropoffPhone: deliveryDetails.phone,
      dropoffNotes: deliveryDetails.notes || 'Cake delivery - please handle carefully and keep upright',
      
      items: items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price
      }))
    };

    const result = await UberDirectService.createDelivery(orderDetails);

    setLoading(false);

    if (result.success) {
      Alert.alert(
        'Delivery Quote Confirmed! 🚚',
        `Delivery has been added to your order.\n\n` +
        `Delivery Fee: £${(result.delivery.fee / 100).toFixed(2)}\n\n` +
        `Please proceed to payment to complete your order. The delivery will be dispatched after payment confirmation.`,
        [
          {
            text: 'Proceed to Payment',
            onPress: () => navigation.navigate('Payment')
          }
        ]
      );
    } else {
      Alert.alert('Error', result.error || 'Failed to create delivery. Please check your Uber Direct credentials.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B4513" />
      
      <HamburgerMenu navigation={navigation} currentRoute={currentRoute} />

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
          <Text style={styles.headerTitle}>Delivery Options</Text>
          <Text style={styles.headerSubtitle}>
            {isDemoMode ? '🎭 Demo Mode' : 'Powered by Uber Direct'}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Demo Mode Banner */}
        {isDemoMode && (
          <View style={styles.demoBanner}>
            <Ionicons name="information-circle" size={24} color="#FF9800" />
            <Text style={styles.demoText}>
              Demo Mode Active - Simulated delivery quotes. Configure Uber Direct in appConfig.js for real deliveries.
            </Text>
          </View>
        )}

        {/* Order Summary */}
        <View style={styles.summaryContainer}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          <Text style={styles.summaryText}>
            {items.length} {items.length === 1 ? 'cake' : 'cakes'} • Total: £{getTotalPrice()}
          </Text>
        </View>

        {/* Delivery Form */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Delivery Details</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Recipient Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter recipient name"
              value={deliveryDetails.name}
              onChangeText={(value) => handleInputChange('name', value)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Phone Number *</Text>
            <TextInput
              style={styles.input}
              placeholder="+44 7123 456789"
              keyboardType="phone-pad"
              value={deliveryDetails.phone}
              onChangeText={(value) => handleInputChange('phone', value)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Delivery Address *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter street address"
              multiline
              numberOfLines={2}
              value={deliveryDetails.address}
              onChangeText={(value) => handleInputChange('address', value)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>City *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter city"
              value={deliveryDetails.city}
              onChangeText={(value) => handleInputChange('city', value)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Postcode *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter postcode"
              autoCapitalize="characters"
              value={deliveryDetails.postcode}
              onChangeText={(value) => handleInputChange('postcode', value)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Delivery Notes (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Special instructions for delivery..."
              multiline
              numberOfLines={3}
              value={deliveryDetails.notes}
              onChangeText={(value) => handleInputChange('notes', value)}
            />
          </View>
        </View>

        {/* Quote Display */}
        {deliveryQuote && (
          <View style={styles.quoteContainer}>
            <Text style={styles.quoteTitle}>Delivery Quote</Text>
            <View style={styles.quoteRow}>
              <Text style={styles.quoteLabel}>Delivery Fee:</Text>
              <Text style={styles.quoteValue}>
                £{(deliveryQuote.fee / 100).toFixed(2)}
              </Text>
            </View>
            <View style={styles.quoteRow}>
              <Text style={styles.quoteLabel}>Est. Pickup:</Text>
              <Text style={styles.quoteValue}>
                {new Date(deliveryQuote.estimatedPickupTime).toLocaleTimeString()}
              </Text>
            </View>
            <View style={styles.quoteRow}>
              <Text style={styles.quoteLabel}>Est. Delivery:</Text>
              <Text style={styles.quoteValue}>
                {new Date(deliveryQuote.estimatedDropoffTime).toLocaleTimeString()}
              </Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.quoteButton}
            onPress={handleGetQuote}
            disabled={quoteLoading}
          >
            {quoteLoading ? (
              <ActivityIndicator color="#8B4513" />
            ) : (
              <>
                <Ionicons name="calculator" size={20} color="#8B4513" />
                <Text style={styles.quoteButtonText}>GET QUOTE</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.confirmButton, !deliveryQuote && styles.disabledButton]}
            onPress={handleConfirmDelivery}
            disabled={!deliveryQuote || loading}
          >
            <LinearGradient
              colors={['#8B4513', '#D2691E']}
              style={styles.confirmButtonGradient}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                  <Text style={styles.confirmButtonText}>CONFIRM DELIVERY</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F0',
  },
  demoBanner: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    margin: 20,
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  demoText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: '#E65100',
    lineHeight: 18,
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
  summaryContainer: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  summaryText: {
    fontSize: 14,
    color: '#666',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 15,
    elevation: 3,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 15,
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
    minHeight: 60,
    textAlignVertical: 'top',
  },
  quoteContainer: {
    backgroundColor: '#E8F5E9',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  quoteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
  },
  quoteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  quoteLabel: {
    fontSize: 14,
    color: '#555',
  },
  quoteValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  quoteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#8B4513',
  },
  quoteButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B4513',
    marginLeft: 10,
  },
  confirmButton: {
    borderRadius: 25,
    elevation: 3,
  },
  disabledButton: {
    opacity: 0.5,
  },
  confirmButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 25,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 10,
  },
});

export default DeliveryOptionsScreen;
