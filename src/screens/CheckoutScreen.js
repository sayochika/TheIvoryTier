import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
  Dimensions,
  StatusBar,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useBasket } from '../context/BasketContext';
import UberDirectService from '../services/UberDirectService';
import HamburgerMenu from '../components/HamburgerMenu';

const { width } = Dimensions.get('window');

const CheckoutScreen = ({ navigation, route }) => {
  const { items, getTotalPrice, setDeliveryCost, deliveryCost, getGrandTotal } = useBasket();
  const currentRoute = route?.name || 'Checkout';

  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postcode: '',
  });

  const [calculatingDelivery, setCalculatingDelivery] = useState(false);
  const [deliveryCalculated, setDeliveryCalculated] = useState(false);

  const itemsTotal = parseFloat(getTotalPrice());
  const grandTotal = parseFloat(getGrandTotal());

  // Auto-calculate delivery when address fields are filled
  useEffect(() => {
    const { address, city, postcode } = customerDetails;
    
    if (address.trim() && city.trim() && postcode.trim() && !deliveryCalculated) {
      // Debounce the calculation
      const timer = setTimeout(() => {
        calculateDeliveryFee();
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [customerDetails.address, customerDetails.city, customerDetails.postcode]);

  const handleInputChange = (field, value) => {
    setCustomerDetails(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Reset delivery calculation if address changes
    if (['address', 'city', 'postcode'].includes(field)) {
      setDeliveryCalculated(false);
    }
  };

  const calculateDeliveryFee = async () => {
    const { address, city, postcode, phone } = customerDetails;
    
    if (!address.trim() || !city.trim() || !postcode.trim()) {
      return;
    }

    setCalculatingDelivery(true);

    const pickupAddress = {
      street_address: '123 Baker Street',
      city: 'London',
      state: 'England',
      zip_code: 'W1U 6AA',
      country: 'GB',
      phone_number: '+447123456789'
    };

    const dropoffAddress = {
      street_address: address,
      city: city,
      state: 'England',
      zip_code: postcode,
      country: 'GB',
      phone_number: phone || '+447123456789'
    };

    const result = await UberDirectService.getDeliveryQuote(
      pickupAddress,
      dropoffAddress
    );

    setCalculatingDelivery(false);

    if (result.success) {
      const deliveryCostInGBP = result.quote.fee / 100;
      setDeliveryCost(deliveryCostInGBP);
      setDeliveryCalculated(true);
    } else {
      // If delivery calculation fails, set a default fee
      setDeliveryCost(5.50);
      setDeliveryCalculated(true);
    }
  };

  const validateForm = () => {
    const { name, email, phone, address, city, postcode } = customerDetails;
    
    if (!name.trim()) {
      Alert.alert('Required Field', 'Please enter your full name');
      return false;
    }
    if (!email.trim()) {
      Alert.alert('Required Field', 'Please enter your email address');
      return false;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return false;
    }
    
    if (!phone.trim()) {
      Alert.alert('Required Field', 'Please enter your phone number');
      return false;
    }
    if (!address.trim()) {
      Alert.alert('Required Field', 'Please enter your delivery address');
      return false;
    }
    if (!city.trim()) {
      Alert.alert('Required Field', 'Please enter your city');
      return false;
    }
    if (!postcode.trim()) {
      Alert.alert('Required Field', 'Please enter your postcode');
      return false;
    }

    return true;
  };

  const handleProceedToPayment = () => {
    if (items.length === 0) {
      Alert.alert('Empty Basket', 'Please add items to your basket before proceeding.');
      return;
    }

    if (!validateForm()) {
      return;
    }

    if (!deliveryCalculated) {
      Alert.alert(
        'Calculating Delivery',
        'Please wait while we calculate your delivery fee...',
        [{ text: 'OK' }]
      );
      calculateDeliveryFee();
      return;
    }

    // Navigate to payment with customer details
    navigation.navigate('Payment', {
      customerDetails: customerDetails
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B4513" />
      
      {/* Hamburger Menu */}
      <HamburgerMenu navigation={navigation} currentRoute={currentRoute} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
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
              <Text style={styles.headerTitle}>Checkout</Text>
              <Text style={styles.headerSubtitle}>Complete your order details</Text>
            </View>
          </LinearGradient>

          {/* Order Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Items</Text>
                <Text style={styles.summaryValue}>{items.length} {items.length === 1 ? 'cake' : 'cakes'}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Cakes Subtotal</Text>
                <Text style={styles.summaryValue}>£{itemsTotal.toFixed(2)}</Text>
              </View>
              
              {deliveryCalculated && (
                <>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Delivery Fee</Text>
                    <Text style={styles.summaryValue}>£{deliveryCost.toFixed(2)}</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryTotalLabel}>Total</Text>
                    <Text style={styles.summaryTotalValue}>£{grandTotal.toFixed(2)}</Text>
                  </View>
                </>
              )}
              
              {calculatingDelivery && (
                <View style={styles.calculatingContainer}>
                  <ActivityIndicator size="small" color="#8B4513" />
                  <Text style={styles.calculatingText}>Calculating delivery fee...</Text>
                </View>
              )}
            </View>
          </View>

          {/* Customer Details Form */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Details</Text>
            
            <View style={styles.formCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  value={customerDetails.name}
                  onChangeText={(value) => handleInputChange('name', value)}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="your.email@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={customerDetails.email}
                  onChangeText={(value) => handleInputChange('email', value)}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone Number *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+44 7123 456789"
                  keyboardType="phone-pad"
                  value={customerDetails.phone}
                  onChangeText={(value) => handleInputChange('phone', value)}
                  placeholderTextColor="#999"
                />
              </View>
            </View>
          </View>

          {/* Delivery Address */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <Text style={styles.sectionSubtitle}>
              Delivery fee will be calculated automatically
            </Text>
            
            <View style={styles.formCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Street Address *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="123 Main Street"
                  value={customerDetails.address}
                  onChangeText={(value) => handleInputChange('address', value)}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>City *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="London"
                  value={customerDetails.city}
                  onChangeText={(value) => handleInputChange('city', value)}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Postcode *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="SW1A 1AA"
                  autoCapitalize="characters"
                  value={customerDetails.postcode}
                  onChangeText={(value) => handleInputChange('postcode', value)}
                  placeholderTextColor="#999"
                />
              </View>
            </View>
          </View>

          {/* Proceed to Payment Button */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.proceedButton}
              onPress={handleProceedToPayment}
              activeOpacity={0.8}
              disabled={calculatingDelivery}
            >
              <LinearGradient
                colors={['#8B4513', '#D2691E']}
                style={styles.buttonGradient}
              >
                {calculatingDelivery ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.proceedButtonText}>
                      Proceed to Payment
                    </Text>
                    {deliveryCalculated && (
                      <Text style={styles.proceedButtonAmount}>
                        £{grandTotal.toFixed(2)}
                      </Text>
                    )}
                    <Ionicons name="arrow-forward" size={24} color="#FFFFFF" />
                  </>
                )}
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
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#666',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12,
  },
  summaryTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryTotalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  calculatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  calculatingText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#8B4513',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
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
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 15,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  proceedButton: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  proceedButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 10,
  },
  proceedButtonAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 10,
  },
});

export default CheckoutScreen;
