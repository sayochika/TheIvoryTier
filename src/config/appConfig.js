/**
 * App Configuration
 * 
 * Set DEMO_MODE to true to test the app without configuring external services
 * Set to false when you have configured Stripe and Uber Direct credentials
 */

const appConfig = {
  // Demo Mode - Set to true for testing without external services
  DEMO_MODE: true, // Change to false when you configure real credentials
  
  // Stripe Configuration
  STRIPE_ENABLED: false, // Set to true when you have Stripe keys configured
  STRIPE_PUBLISHABLE_KEY: 'pk_test_YOUR_KEY_HERE', // Replace with your key
  
  // Backend Configuration
  BACKEND_URL: 'http://localhost:3000', // Update with your backend URL
  // For iOS: Use your computer's IP (e.g., 'http://192.168.1.100:3000')
  // For Android: Use 'http://10.0.2.2:3000'
  // For Production: Use your deployed backend URL
  
  // Uber Direct Configuration
  UBER_DIRECT_ENABLED: false, // Set to true when you have Uber Direct credentials
  UBER_CLIENT_ID: 'YOUR_UBER_CLIENT_ID',
  UBER_CLIENT_SECRET: 'YOUR_UBER_CLIENT_SECRET',
  UBER_CUSTOMER_ID: 'YOUR_UBER_CUSTOMER_ID',
  
  // Your Bakery Information
  BAKERY_NAME: 'The Ivory Tier',
  BAKERY_ADDRESS: '123 Baker Street',
  BAKERY_CITY: 'London',
  BAKERY_POSTCODE: 'W1U 6AA',
  BAKERY_PHONE: '+447123456789',
  
  // Demo Mode Settings
  DEMO_PAYMENT_DELAY: 2000, // Simulated payment processing time (ms)
  DEMO_DELIVERY_FEE: 5.50, // Simulated delivery fee in GBP
};

export default appConfig;
