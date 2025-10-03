import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TextInput
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as MailComposer from 'expo-mail-composer';
import { useBasket } from '../context/BasketContext';
import StripeService from '../services/StripeService';
import HamburgerMenu from '../components/HamburgerMenu';
import appConfig from '../config/appConfig';

const PaymentScreen = ({ navigation, route }) => {
  const { items, getTotalPrice, getGrandTotal, deliveryCost, clearBasket } = useBasket();
  const currentRoute = route?.name || 'Payment';

  // Get customer details from checkout
  const checkoutCustomerDetails = route.params?.customerDetails || {};

  const [loading, setLoading] = useState(false);
  
  const [customerDetails, setCustomerDetails] = useState({
    name: checkoutCustomerDetails.name || '',
    email: checkoutCustomerDetails.email || '',
    phone: checkoutCustomerDetails.phone || '',
    address: checkoutCustomerDetails.address || '',
    city: checkoutCustomerDetails.city || '',
    postcode: checkoutCustomerDetails.postcode || '',
    cardNumber: '',
    cardExpiry: '',
    cardCVC: ''
  });

  const itemsTotal = parseFloat(getTotalPrice());
  const totalAmount = parseFloat(getGrandTotal());
  const isDemoMode = appConfig.DEMO_MODE || !appConfig.STRIPE_ENABLED;

  const handleInputChange = (field, value) => {
    setCustomerDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    const { name, email, cardNumber, cardExpiry, cardCVC } = customerDetails;
    
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return false;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }
    if (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length < 13) {
      Alert.alert('Error', 'Please enter a valid card number');
      return false;
    }
    if (!cardExpiry.trim() || !cardExpiry.includes('/')) {
      Alert.alert('Error', 'Please enter card expiry (MM/YY)');
      return false;
    }
    if (!cardCVC.trim() || cardCVC.length < 3) {
      Alert.alert('Error', 'Please enter card CVC');
      return false;
    }

    return true;
  };

  // Generate unique order ID
  const generateOrderId = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `IVT-${timestamp}-${random}`;
  };

  // Send order confirmation email to seller (automatic, background)
  const sendOrderEmailToSeller = async (orderId, paymentId) => {
    const orderDate = new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    let orderSummary = '\n--- ORDER DETAILS ---\n';
    items.forEach((item, index) => {
      orderSummary += `${index + 1}. ${item.name}\n`;
      orderSummary += `   Category: ${item.category}\n`;
      orderSummary += `   Quantity: ${item.quantity} ${item.quantity === 1 ? 'cake' : 'cakes'}\n`;
      orderSummary += `   Price: £${item.price.toFixed(2)} per cake\n`;
      orderSummary += `   Subtotal: £${(item.price * item.quantity).toFixed(2)}\n\n`;
    });

    const sellerEmailBody = `
🎂 NEW ORDER RECEIVED - The Ivory Tier

ORDER INFORMATION:
Order ID: ${orderId}
Payment ID: ${paymentId}
Order Date: ${orderDate}
Order Status: ${isDemoMode ? 'DEMO ORDER' : 'PAID'}

CUSTOMER DETAILS:
Name: ${customerDetails.name}
Email: ${customerDetails.email}
Phone: ${customerDetails.phone}

DELIVERY ADDRESS:
${customerDetails.address}
${customerDetails.city}
${customerDetails.postcode}
United Kingdom

${orderSummary}

PRICING BREAKDOWN:
Cakes Subtotal: £${itemsTotal.toFixed(2)}
Delivery Fee: £${deliveryCost.toFixed(2)}
Total Amount Paid: £${totalAmount.toFixed(2)}

${isDemoMode ? '\n⚠️ NOTE: This is a DEMO order. No real payment was processed.\n' : '\n✅ Payment has been successfully processed via Stripe.\n'}

ACTION REQUIRED:
Please contact the customer to confirm order details and arrange delivery.

---
The Ivory Tier Order Management System
    `;

    try {
      // Log email details (in production, this would send via email service API)
      console.log('📧 Seller Email:', {
        to: 'sayochika@gmail.com',
        subject: `🎂 New Order ${orderId} - £${totalAmount.toFixed(2)} - ${customerDetails.name}`,
        body: sellerEmailBody
      });
      
      // Note: In production, you would use an email service API (SendGrid, AWS SES, etc.)
      // For now, we'll simulate successful sending
      return true;
    } catch (error) {
      console.error('Error sending seller email:', error);
      return false;
    }
  };

  // Send order confirmation email to buyer (automatic, background)
  const sendOrderEmailToBuyer = async (orderId, paymentId) => {
    const orderDate = new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    let orderSummary = '';
    items.forEach((item, index) => {
      orderSummary += `${index + 1}. ${item.name}\n`;
      orderSummary += `   Quantity: ${item.quantity} ${item.quantity === 1 ? 'cake' : 'cakes'}\n`;
      orderSummary += `   Price: £${item.price.toFixed(2)} per cake\n`;
      orderSummary += `   Subtotal: £${(item.price * item.quantity).toFixed(2)}\n\n`;
    });

    const buyerEmailBody = `
Dear ${customerDetails.name},

Thank you for your order with The Ivory Tier! 🎂

We're delighted to confirm that we've received your order and payment.

ORDER CONFIRMATION:
Order ID: ${orderId}
Order Date: ${orderDate}
${isDemoMode ? 'Status: Demo Order\n' : 'Status: Payment Confirmed\n'}

YOUR ORDER:
${orderSummary}

DELIVERY ADDRESS:
${customerDetails.address}
${customerDetails.city}
${customerDetails.postcode}
United Kingdom

ORDER SUMMARY:
Cakes Subtotal: £${itemsTotal.toFixed(2)}
Delivery Fee: £${deliveryCost.toFixed(2)}
Total Paid: £${totalAmount.toFixed(2)}

WHAT'S NEXT?
Our team will contact you shortly to confirm your delivery details and timing. Your cakes will be freshly prepared with the utmost care and attention to detail.

If you have any questions or need to make changes to your order, please don't hesitate to contact us:
📞 Phone: +44 7123 456789
📧 Email: info@theivorytier.com

Thank you for choosing The Ivory Tier. We look forward to making your celebration extra special!

Warm regards,
The Ivory Tier Team

---
This is an automated confirmation email. Please do not reply directly to this email.
    `;

    try {
      // Log email details (in production, this would send via email service API)
      console.log('📧 Buyer Email:', {
        to: customerDetails.email,
        subject: `Order Confirmation - ${orderId} - The Ivory Tier`,
        body: buyerEmailBody
      });
      
      // Note: In production, you would use an email service API (SendGrid, AWS SES, etc.)
      // For now, we'll simulate successful sending
      return true;
    } catch (error) {
      console.error('Error sending buyer email:', error);
      return false;
    }
  };

  const handlePayment = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Generate unique order ID
      const orderId = generateOrderId();
      
      // Prepare order details
      const orderDetails = {
        orderId: orderId,
        items: items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          subtotal: item.price * item.quantity
        })),
        itemsTotal: itemsTotal,
        deliveryCost: deliveryCost,
        totalAmount: totalAmount,
        orderDate: new Date().toISOString(),
        customerName: customerDetails.name,
        customerEmail: customerDetails.email,
        customerPhone: customerDetails.phone
      };

      if (isDemoMode) {
        // Demo mode - simulate payment
        console.log('🎭 DEMO MODE: Simulating payment processing');
        await new Promise(resolve => setTimeout(resolve, appConfig.DEMO_PAYMENT_DELAY));
        
        const demoPaymentId = `demo_pi_${Date.now()}`;
        
        // Send emails automatically in background
        await sendOrderEmailToSeller(orderId, demoPaymentId);
        await sendOrderEmailToBuyer(orderId, demoPaymentId);
        
        setLoading(false);
        
        // Clear basket and navigate to Order Confirmation page
        clearBasket();
        navigation.navigate('OrderConfirmation', {
          orderDetails: {
            orderId,
            paymentId: demoPaymentId,
            items: items.map(item => ({
              ...item,
              image: item.image
            })),
            itemsTotal,
            deliveryCost,
            totalAmount,
            orderDate: new Date().toISOString(),
            customerName: customerDetails.name,
            customerEmail: customerDetails.email,
            customerPhone: customerDetails.phone
          }
        });
      } else {
        // Real mode - create payment intent
        const result = await StripeService.createPaymentIntent(
          totalAmount,
          customerDetails.email,
          customerDetails.name,
          orderDetails
        );

        setLoading(false);

        if (!result.success) {
          Alert.alert('Error', result.error || 'Failed to process payment');
          return;
        }

        // Send emails automatically in background
        await sendOrderEmailToSeller(orderId, result.paymentIntentId);
        await sendOrderEmailToBuyer(orderId, result.paymentIntentId);

        // Clear basket and navigate to Order Confirmation page
        clearBasket();
        navigation.navigate('OrderConfirmation', {
          orderDetails: {
            orderId,
            paymentId: result.paymentIntentId,
            items: items.map(item => ({
              ...item,
              image: item.image
            })),
            itemsTotal,
            deliveryCost,
            totalAmount,
            orderDate: new Date().toISOString(),
            customerName: customerDetails.name,
            customerEmail: customerDetails.email,
            customerPhone: customerDetails.phone
          }
        });
      }
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', error.message || 'An unexpected error occurred');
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
          <Text style={styles.headerTitle}>Secure Payment</Text>
          <Text style={styles.headerSubtitle}>
            {isDemoMode ? '🎭 Demo Mode' : 'Powered by Stripe'}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Demo Mode Banner */}
        {isDemoMode && (
          <View style={styles.demoBanner}>
            <Ionicons name="information-circle" size={24} color="#FF9800" />
            <Text style={styles.demoText}>
              Demo Mode Active - No real payment will be processed. Configure Stripe in appConfig.js for real payments.
            </Text>
          </View>
        )}

        {/* Order Summary */}
        <View style={styles.summaryContainer}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          
          {items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemName}>
                {item.name} x {item.quantity}
              </Text>
              <Text style={styles.itemPrice}>
                £{(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <Text style={styles.itemName}>Subtotal (Cakes)</Text>
            <Text style={styles.itemPrice}>£{itemsTotal.toFixed(2)}</Text>
          </View>

          {deliveryCost > 0 && (
            <View style={styles.itemRow}>
              <Text style={styles.itemName}>Delivery Fee</Text>
              <Text style={styles.itemPrice}>£{deliveryCost.toFixed(2)}</Text>
            </View>
          )}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>£{totalAmount.toFixed(2)}</Text>
          </View>
        </View>

        {/* Customer Details */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Customer Details</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              value={customerDetails.name}
              onChangeText={(value) => handleInputChange('name', value)}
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
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Phone Number (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="+44 7123 456789"
              keyboardType="phone-pad"
              value={customerDetails.phone}
              onChangeText={(value) => handleInputChange('phone', value)}
            />
          </View>
        </View>

        {/* Card Details */}
        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Card Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Card Number *</Text>
            <TextInput
              style={styles.input}
              placeholder="4242 4242 4242 4242"
              keyboardType="number-pad"
              maxLength={19}
              value={customerDetails.cardNumber}
              onChangeText={(value) => {
                // Format card number with spaces
                const formatted = value.replace(/\s/g, '').match(/.{1,4}/g)?.join(' ') || value;
                handleInputChange('cardNumber', formatted);
              }}
            />
          </View>

          <View style={styles.cardRow}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.inputLabel}>Expiry Date *</Text>
              <TextInput
                style={styles.input}
                placeholder="MM/YY"
                keyboardType="number-pad"
                maxLength={5}
                value={customerDetails.cardExpiry}
                onChangeText={(value) => {
                  // Format expiry date
                  const formatted = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2');
                  handleInputChange('cardExpiry', formatted);
                }}
              />
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>CVC *</Text>
              <TextInput
                style={styles.input}
                placeholder="123"
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
                value={customerDetails.cardCVC}
                onChangeText={(value) => handleInputChange('cardCVC', value)}
              />
            </View>
          </View>

          {isDemoMode && (
            <Text style={styles.testCardHint}>
              💡 Test card: 4242 4242 4242 4242, Expiry: 12/25, CVC: 123
            </Text>
          )}
        </View>

        {/* Security Information */}
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
            <Text style={styles.infoText}>
              {isDemoMode ? 'Demo mode - no real payment' : 'Secure payment with Stripe'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="lock-closed" size={20} color="#4CAF50" />
            <Text style={styles.infoText}>Your data is encrypted</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="card" size={20} color="#4CAF50" />
            <Text style={styles.infoText}>All major cards accepted</Text>
          </View>
        </View>

        {/* Pay Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.payButton, loading && styles.disabledButton]}
            onPress={handlePayment}
            disabled={loading}
          >
            <LinearGradient
              colors={isDemoMode ? ['#FF9800', '#F57C00'] : ['#4CAF50', '#45A049']}
              style={styles.payButtonGradient}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name={isDemoMode ? "flask" : "lock-closed"} size={20} color="#FFFFFF" />
                  <Text style={styles.payButtonText}>
                    {isDemoMode ? 'DEMO PAY' : 'PAY'} £{totalAmount.toFixed(2)}
                  </Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            By completing this payment, you agree to our Terms of Service and Privacy Policy.
          </Text>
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
  summaryContainer: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    marginTop: 10,
    padding: 20,
    borderRadius: 15,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  itemName: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 15,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B4513',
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
  cardContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 15,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  cardRow: {
    flexDirection: 'row',
  },
  testCardHint: {
    fontSize: 12,
    color: '#FF9800',
    marginTop: 10,
    fontStyle: 'italic',
  },
  infoContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 15,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 13,
    color: '#555',
    marginLeft: 12,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  payButton: {
    borderRadius: 25,
    elevation: 3,
    marginBottom: 15,
  },
  disabledButton: {
    opacity: 0.5,
  },
  payButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 25,
  },
  payButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 10,
  },
  disclaimer: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default PaymentScreen;
