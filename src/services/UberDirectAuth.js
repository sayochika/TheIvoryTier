import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import appConfig from '../config/appConfig';

const UBER_AUTH_URL = 'https://auth.uber.com/oauth/v2/token';

// Get credentials from config
const CLIENT_ID = appConfig.UBER_CLIENT_ID;
const CLIENT_SECRET = appConfig.UBER_CLIENT_SECRET;
const CUSTOMER_ID = appConfig.UBER_CUSTOMER_ID;

class UberDirectAuth {
  /**
   * Check if service is in demo mode
   */
  isDemoMode() {
    return appConfig.DEMO_MODE || !appConfig.UBER_DIRECT_ENABLED;
  }
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  /**
   * Get OAuth access token (cached or new)
   * @returns {Promise<string>} Access token
   */
  async getAccessToken() {
    // Demo mode - return fake token
    if (this.isDemoMode()) {
      console.log('🎭 DEMO MODE: Returning demo access token');
      return 'demo_token_' + Date.now();
    }

    // Check if we have a valid cached token
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    // Try to load from storage
    const cachedToken = await this.loadCachedToken();
    if (cachedToken) {
      return cachedToken;
    }

    // Request new token
    try {
      const response = await axios.post(
        UBER_AUTH_URL,
        new URLSearchParams({
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
          grant_type: 'client_credentials',
          scope: 'eats.deliveries'
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          timeout: 10000
        }
      );

      this.accessToken = response.data.access_token;
      // Token expires in seconds, convert to milliseconds and subtract 5 minutes for safety
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - (5 * 60 * 1000);
      
      // Store token in AsyncStorage for persistence
      await AsyncStorage.setItem('uber_access_token', this.accessToken);
      await AsyncStorage.setItem('uber_token_expiry', this.tokenExpiry.toString());

      return this.accessToken;
    } catch (error) {
      console.error('Error obtaining Uber Direct access token:', error);
      throw new Error('Failed to authenticate with Uber Direct. Please check your credentials in appConfig.js');
    }
  }

  /**
   * Load cached token from storage
   * @returns {Promise<string|null>} Cached token or null
   */
  async loadCachedToken() {
    try {
      const token = await AsyncStorage.getItem('uber_access_token');
      const expiry = await AsyncStorage.getItem('uber_token_expiry');
      
      if (token && expiry && Date.now() < parseInt(expiry)) {
        this.accessToken = token;
        this.tokenExpiry = parseInt(expiry);
        return token;
      }
    } catch (error) {
      console.error('Error loading cached token:', error);
    }
    return null;
  }

  /**
   * Clear stored credentials
   */
  async clearCredentials() {
    this.accessToken = null;
    this.tokenExpiry = null;
    await AsyncStorage.removeItem('uber_access_token');
    await AsyncStorage.removeItem('uber_token_expiry');
  }

  /**
   * Get customer ID
   * @returns {string} Customer ID
   */
  getCustomerId() {
    return CUSTOMER_ID;
  }
}

export default new UberDirectAuth();
