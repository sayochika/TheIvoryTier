import axios from 'axios';
import appConfig from '../config/appConfig';

// Backend server URL from config
const BACKEND_URL = appConfig.BACKEND_URL;

class StripeService {
  /**
   * Check if service is in demo mode
   */
  isDemoMode() {
    return appConfig.DEMO_MODE || !appConfig.STRIPE_ENABLED;
  }
  /**
   * Create a payment intent on the backend server
   * @param {number} amount - Amount in GBP (e.g., 150.50)
   * @param {string} customerEmail - Customer email address
   * @param {string} customerName - Customer name
   * @param {object} orderDetails - Order details including items
   * @returns {Promise<object>} Payment intent result
   */
  async createPaymentIntent(amount, customerEmail, customerName, orderDetails) {
    // Demo mode - simulate payment intent creation
    if (this.isDemoMode()) {
      console.log('🎭 DEMO MODE: Simulating payment intent creation');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
      
      return {
        success: true,
        clientSecret: 'demo_secret_' + Date.now(),
        paymentIntentId: 'demo_pi_' + Date.now(),
        demoMode: true
      };
    }

    // Real mode - call backend
    try {
      const response = await axios.post(`${BACKEND_URL}/create-payment-intent`, {
        amount: amount,
        currency: 'gbp',
        customerEmail: customerEmail,
        customerName: customerName,
        orderDetails: orderDetails
      }, {
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        clientSecret: response.data.clientSecret,
        paymentIntentId: response.data.paymentIntentId
      };
    } catch (error) {
      console.error('Error creating payment intent:', error);
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to create payment intent. Please check backend server is running.'
      };
    }
  }

  /**
   * Get the status of a payment intent
   * @param {string} paymentIntentId - Payment intent ID
   * @returns {Promise<object>} Payment status result
   */
  async getPaymentStatus(paymentIntentId) {
    try {
      const response = await axios.get(`${BACKEND_URL}/payment-intent/${paymentIntentId}`, {
        timeout: 10000
      });

      return {
        success: true,
        status: response.data.status,
        amount: response.data.amount,
        currency: response.data.currency
      };
    } catch (error) {
      console.error('Error getting payment status:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to get payment status'
      };
    }
  }

  /**
   * Request a refund for a payment
   * @param {string} paymentIntentId - Payment intent ID to refund
   * @param {number|null} amount - Amount to refund (null for full refund)
   * @param {string} reason - Reason for refund
   * @returns {Promise<object>} Refund result
   */
  async requestRefund(paymentIntentId, amount = null, reason = 'requested_by_customer') {
    try {
      const response = await axios.post(`${BACKEND_URL}/refund`, {
        paymentIntentId: paymentIntentId,
        amount: amount,
        reason: reason
      }, {
        timeout: 10000
      });

      return {
        success: true,
        refundId: response.data.refundId,
        status: response.data.status,
        amount: response.data.amount
      };
    } catch (error) {
      console.error('Error requesting refund:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to process refund'
      };
    }
  }

  /**
   * Check if backend server is reachable
   * @returns {Promise<boolean>} True if server is reachable
   */
  async checkServerHealth() {
    try {
      const response = await axios.get(`${BACKEND_URL}/`, {
        timeout: 5000
      });
      return response.status === 200;
    } catch (error) {
      console.error('Backend server not reachable:', error.message);
      return false;
    }
  }
}

export default new StripeService();
