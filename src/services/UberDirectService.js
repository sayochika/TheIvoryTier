import axios from 'axios';
import UberDirectAuth from './UberDirectAuth';
import appConfig from '../config/appConfig';

const UBER_API_BASE_URL = 'https://api.uber.com/v1/deliveries';

class UberDirectService {
  /**
   * Check if service is in demo mode
   */
  isDemoMode() {
    return UberDirectAuth.isDemoMode();
  }
  /**
   * Create authenticated axios instance
   * @returns {Promise<object>} Axios instance with auth headers
   */
  async getAxiosInstance() {
    const token = await UberDirectAuth.getAccessToken();
    return axios.create({
      baseURL: UBER_API_BASE_URL,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });
  }

  /**
   * Get delivery quote
   * @param {object} pickupAddress - Pickup address object
   * @param {object} dropoffAddress - Dropoff address object
   * @returns {Promise<object>} Quote result
   */
  async getDeliveryQuote(pickupAddress, dropoffAddress) {
    // Demo mode - simulate delivery quote
    if (this.isDemoMode()) {
      console.log('🎭 DEMO MODE: Simulating delivery quote');
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay
      
      const now = new Date();
      const pickupTime = new Date(now.getTime() + 30 * 60000); // 30 mins from now
      const dropoffTime = new Date(now.getTime() + 60 * 60000); // 60 mins from now
      
      return {
        success: true,
        quote: {
          id: 'demo_quote_' + Date.now(),
          fee: Math.round(appConfig.DEMO_DELIVERY_FEE * 100), // Convert to pence
          currency: 'GBP',
          estimatedPickupTime: pickupTime.toISOString(),
          estimatedDropoffTime: dropoffTime.toISOString(),
          expiresAt: new Date(now.getTime() + 15 * 60000).toISOString(),
          demoMode: true
        }
      };
    }

    // Real mode - call Uber Direct API
    try {
      const axiosInstance = await this.getAxiosInstance();
      
      const quoteData = {
        pickup_address: pickupAddress,
        dropoff_address: dropoffAddress,
        pickup_phone_number: pickupAddress.phone_number || '+447123456789',
        dropoff_phone_number: dropoffAddress.phone_number
      };

      const response = await axiosInstance.post('/quotes', quoteData);
      
      return {
        success: true,
        quote: {
          id: response.data.id,
          fee: response.data.fee,
          currency: response.data.currency,
          estimatedPickupTime: response.data.pickup_eta,
          estimatedDropoffTime: response.data.dropoff_eta,
          expiresAt: response.data.expires_at
        }
      };
    } catch (error) {
      console.error('Error getting delivery quote:', error.response?.data || error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to get delivery quote. Please check your Uber Direct credentials in appConfig.js'
      };
    }
  }

  /**
   * Create delivery order
   * @param {object} orderDetails - Order details object
   * @returns {Promise<object>} Delivery creation result
   */
  async createDelivery(orderDetails) {
    // Demo mode - simulate delivery creation
    if (this.isDemoMode()) {
      console.log('🎭 DEMO MODE: Simulating delivery creation');
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate network delay
      
      const deliveryId = 'demo_delivery_' + Date.now();
      
      return {
        success: true,
        delivery: {
          id: deliveryId,
          trackingUrl: `https://demo-tracking.uber.com/${deliveryId}`,
          status: 'pending',
          courier: null,
          fee: Math.round(appConfig.DEMO_DELIVERY_FEE * 100),
          currency: 'GBP',
          demoMode: true
        }
      };
    }

    // Real mode - call Uber Direct API
    try {
      const axiosInstance = await this.getAxiosInstance();
      
      const deliveryData = {
        pickup_address: orderDetails.pickupAddress,
        pickup_name: orderDetails.pickupName || 'The Ivory Tier',
        pickup_phone_number: orderDetails.pickupPhone || '+447123456789',
        pickup_notes: orderDetails.pickupNotes || 'Please handle cakes with care - fragile items',
        
        dropoff_address: orderDetails.dropoffAddress,
        dropoff_name: orderDetails.dropoffName,
        dropoff_phone_number: orderDetails.dropoffPhone,
        dropoff_notes: orderDetails.dropoffNotes || 'Cake delivery - handle with care, keep upright',
        
        manifest_items: orderDetails.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          size: 'large', // Cakes are typically large items
          price: Math.round(item.price * 100), // Convert to cents
          dimensions: {
            length: 30,
            width: 30,
            height: 20
          },
          must_be_upright: true // Critical for cakes!
        })),
        
        pickup_ready_dt: orderDetails.pickupReadyTime || new Date(Date.now() + 30 * 60000).toISOString(), // 30 mins from now
        dropoff_ready_dt: orderDetails.dropoffReadyTime,
        
        undeliverable_action: 'return', // Return to sender if undeliverable
        
        external_store_id: UberDirectAuth.getCustomerId(),
        external_delivery_id: orderDetails.orderId
      };

      const response = await axiosInstance.post('/', deliveryData, {
        headers: {
          'x-idempotency-key': orderDetails.orderId // Prevent duplicate orders
        }
      });

      return {
        success: true,
        delivery: {
          id: response.data.id,
          trackingUrl: response.data.tracking_url,
          status: response.data.status,
          courier: response.data.courier,
          fee: response.data.fee,
          currency: response.data.currency
        }
      };
    } catch (error) {
      console.error('Error creating delivery:', error.response?.data || error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create delivery'
      };
    }
  }

  /**
   * Get delivery status
   * @param {string} deliveryId - Delivery ID
   * @returns {Promise<object>} Delivery status result
   */
  async getDeliveryStatus(deliveryId) {
    try {
      const axiosInstance = await this.getAxiosInstance();
      const response = await axiosInstance.get(`/${deliveryId}`);

      return {
        success: true,
        delivery: {
          id: response.data.id,
          status: response.data.status,
          trackingUrl: response.data.tracking_url,
          courier: response.data.courier,
          pickupEta: response.data.pickup_eta,
          dropoffEta: response.data.dropoff_eta,
          location: response.data.courier?.location
        }
      };
    } catch (error) {
      console.error('Error getting delivery status:', error.response?.data || error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to get delivery status'
      };
    }
  }

  /**
   * Cancel delivery
   * @param {string} deliveryId - Delivery ID to cancel
   * @returns {Promise<object>} Cancellation result
   */
  async cancelDelivery(deliveryId) {
    try {
      const axiosInstance = await this.getAxiosInstance();
      await axiosInstance.post(`/${deliveryId}/cancel`);

      return {
        success: true,
        message: 'Delivery cancelled successfully'
      };
    } catch (error) {
      console.error('Error cancelling delivery:', error.response?.data || error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to cancel delivery'
      };
    }
  }
}

export default new UberDirectService();
