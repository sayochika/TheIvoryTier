# The Ivory Tier - Payment & Delivery Integration Setup Guide

## 🎉 Features Implemented

Your app now includes:

1. ✅ **Stripe Payment Integration** - Secure card payments with Stripe
2. ✅ **Uber Direct Delivery Integration** - Professional delivery service
3. ✅ **Updated Checkout Screen** - Four action buttons (Enquiry, Call, Delivery, Payment)
4. ✅ **Payment Screen** - Beautiful UI for collecting payment details
5. ✅ **Delivery Options Screen** - Get quotes and schedule deliveries
6. ✅ **Backend Server** - Node.js/Express server for payment processing

---

## 📋 Setup Instructions

### Part 1: Stripe Payment Setup

#### Step 1: Create Stripe Account

1. Visit https://stripe.com/gb
2. Click "Sign up" and complete registration
3. Verify your email address
4. Complete business profile

#### Step 2: Get Stripe API Keys

1. Log into Stripe Dashboard: https://dashboard.stripe.com
2. Click "Developers" in the left menu
3. Click "API keys"
4. You'll see two keys:
   - **Publishable key** (starts with `pk_test_`)
   - **Secret key** (starts with `sk_test_`) - Click "Reveal test key"
5. Copy both keys

#### Step 3: Update App with Stripe Keys

Open `/src/screens/PaymentScreen.js` and replace:

```javascript
const STRIPE_PUBLISHABLE_KEY = 'pk_test_YOUR_PUBLISHABLE_KEY_HERE';
```

With your actual publishable key:

```javascript
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51abc123...'; // Your actual key
```

#### Step 4: Set Up Backend Server

1. Navigate to the backend directory:
```bash
cd /path/to/ivory-tier-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Edit `.env` file and add your Stripe secret key:
```
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
PORT=3000
```

5. Start the server:
```bash
npm start
```

The server will run on http://localhost:3000

#### Step 5: Update App Backend URL

Open `/src/services/StripeService.js` and update:

```javascript
const BACKEND_URL = 'http://YOUR_COMPUTER_IP:3000';
```

**For iOS Simulator:** Use your computer's IP address (e.g., `http://192.168.1.100:3000`)
**For Android Emulator:** Use `http://10.0.2.2:3000`
**For Production:** Deploy backend to Heroku/Railway and use that URL

#### Step 6: Deploy Backend (Optional - For Production)

**Option A: Deploy to Heroku**

1. Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli
2. Login: `heroku login`
3. Create app: `heroku create ivory-tier-backend`
4. Set environment variables:
```bash
heroku config:set STRIPE_SECRET_KEY=sk_test_your_key
```
5. Deploy:
```bash
git init
git add .
git commit -m "Initial commit"
git push heroku master
```
6. Your backend URL will be: `https://ivory-tier-backend.herokuapp.com`

**Option B: Deploy to Railway**

1. Visit https://railway.app
2. Sign up/Login
3. Click "New Project" > "Deploy from GitHub"
4. Select your backend repository
5. Add environment variables in Railway dashboard
6. Deploy automatically

---

### Part 2: Uber Direct Delivery Setup

#### Step 1: Create Uber Direct Account

1. Visit https://direct.uber.com
2. Click "Sign up" or "Get Started"
3. Complete business registration
4. Verify your business details
5. Add billing information

**Note:** Uber Direct is currently available only in select regions. Check availability at https://direct.uber.com

#### Step 2: Get Uber Direct API Credentials

1. Log into Uber Direct Dashboard
2. Navigate to **Management > Developer** tab
3. You'll see three credentials:
   - **Client ID**
   - **Client Secret**
   - **Customer ID**
4. Copy all three credentials

**Important:** Start with **Test mode** credentials for development!

#### Step 3: Update App with Uber Direct Credentials

Open `/src/services/UberDirectAuth.js` and replace:

```javascript
const CLIENT_ID = 'YOUR_UBER_CLIENT_ID';
const CLIENT_SECRET = 'YOUR_UBER_CLIENT_SECRET';
const CUSTOMER_ID = 'YOUR_UBER_CUSTOMER_ID';
```

With your actual credentials.

#### Step 4: Update Your Bakery Address

Open `/src/screens/DeliveryOptionsScreen.js` and update:

```javascript
const pickupAddress = {
  street_address: '123 Baker Street', // REPLACE WITH YOUR ADDRESS
  city: 'London',
  state: 'England',
  zip_code: 'W1U 6AA',
  country: 'GB',
  phone_number: '+447123456789' // REPLACE WITH YOUR PHONE
};
```

---

## 🧪 Testing

### Test Stripe Payments

Use these test cards (no real money charged):

**Successful Payment:**
- Card: `4242 4242 4242 4242`
- Expiry: Any future date (e.g., 12/25)
- CVC: Any 3 digits (e.g., 123)
- ZIP: Any 5 digits (e.g., 12345)

**3D Secure Authentication:**
- Card: `4000 0025 0000 3155`

**Payment Declined:**
- Card: `4000 0000 0000 9995`

### Test Uber Direct Delivery

1. Use test mode credentials
2. Use valid UK addresses
3. Get quotes before creating deliveries
4. Check Uber Direct Dashboard for delivery status

---

## 🚀 Running the App

### Start Backend Server

```bash
cd ivory-tier-backend
npm start
```

Keep this running in a terminal window.

### Start React Native App

```bash
cd TheIvoryTier
npm start
```

Then press:
- `i` for iOS simulator
- `a` for Android emulator
- Scan QR code with Expo Go app on physical device

---

## 📱 Using the Features

### Making a Payment

1. Add cakes to basket
2. Navigate to Checkout
3. Click "Make Payment" button
4. Enter customer details (name, email, phone)
5. Enter card details
6. Click "PAY £XXX.XX"
7. Payment processes through Stripe
8. Success message appears
9. Basket clears automatically

### Requesting Delivery

1. Add cakes to basket
2. Navigate to Checkout
3. Click "Request Delivery" button
4. Enter delivery details (name, phone, address, city, postcode)
5. Click "GET QUOTE" to see delivery fee and time
6. Review quote details
7. Click "CONFIRM DELIVERY"
8. Delivery scheduled with Uber Direct
9. Tracking information provided

---

## 🔒 Security Best Practices

### DO:
✅ Keep secret keys in `.env` files
✅ Add `.env` to `.gitignore`
✅ Use test mode for development
✅ Use HTTPS for production backend
✅ Validate all user inputs
✅ Log payment events for auditing

### DON'T:
❌ Commit API keys to Git
❌ Expose secret keys in client code
❌ Use production keys for testing
❌ Store card details in your app
❌ Skip input validation

---

## 🐛 Troubleshooting

### Issue: "Failed to create payment intent"

**Solution:**
- Check backend server is running
- Verify BACKEND_URL in StripeService.js
- Check Stripe secret key is correct
- Look at backend server logs for errors

### Issue: "Failed to get delivery quote"

**Solution:**
- Verify Uber Direct credentials are correct
- Check you're using test mode credentials for development
- Ensure addresses are valid UK addresses
- Check Uber Direct is available in your region

### Issue: Payment screen shows error

**Solution:**
- Verify Stripe publishable key is correct
- Check internet connection
- Ensure @stripe/stripe-react-native is installed
- Restart app after adding keys

### Issue: Backend connection refused

**Solution:**
- For iOS: Use computer's IP address, not localhost
- For Android: Use 10.0.2.2 instead of localhost
- Check firewall isn't blocking port 3000
- Ensure backend server is running

---

## 📊 Monitoring

### Stripe Dashboard

Monitor payments at: https://dashboard.stripe.com

- View all transactions
- Track successful/failed payments
- Manage refunds
- View customer details
- Download reports

### Uber Direct Dashboard

Monitor deliveries at: https://direct.uber.com

- Track active deliveries
- View delivery history
- Monitor courier locations
- Manage delivery settings
- View analytics

---

## 💰 Pricing

### Stripe Fees (UK)

- **UK cards:** 1.5% + 20p per transaction
- **Premium UK cards:** 1.9% + 20p per transaction
- **International cards:** 2.5% + 20p per transaction
- **No monthly fees**
- **No setup fees**

### Uber Direct Fees

- **Per-delivery pricing:** Varies by distance and time
- **Typical range:** £3-£8 for local deliveries
- **No monthly fees**
- **Pay only for deliveries you request**

---

## 🎓 Next Steps

### For Development

1. ✅ Test payments with test cards
2. ✅ Test delivery quotes with test addresses
3. ✅ Verify all screens work correctly
4. ✅ Test error handling
5. ✅ Check email receipts are sent

### For Production

1. Switch to Stripe live mode keys
2. Switch to Uber Direct production credentials
3. Deploy backend to Heroku/Railway
4. Update BACKEND_URL to production URL
5. Test with real payment (small amount)
6. Test real delivery in your area
7. Set up webhook endpoints
8. Configure email notifications
9. Add terms of service and privacy policy
10. Submit app to App Store/Play Store

---

## 📚 Additional Resources

### Stripe
- Documentation: https://stripe.com/docs
- React Native SDK: https://github.com/stripe/stripe-react-native
- Dashboard: https://dashboard.stripe.com
- Support: https://support.stripe.com

### Uber Direct
- Documentation: https://developer.uber.com/docs/deliveries
- Dashboard: https://direct.uber.com
- Support: Contact through dashboard

### Deployment
- Heroku: https://www.heroku.com
- Railway: https://railway.app
- DigitalOcean: https://www.digitalocean.com

---

## ✅ Checklist

Before going live, ensure:

- [ ] Stripe account verified
- [ ] Uber Direct account approved
- [ ] Test payments working
- [ ] Test deliveries working
- [ ] Backend deployed to production
- [ ] Production API keys configured
- [ ] Webhooks set up
- [ ] Email notifications configured
- [ ] Terms of service added
- [ ] Privacy policy added
- [ ] App tested on real devices
- [ ] Customer support process ready

---

## 🆘 Support

If you need help:

1. Check this guide first
2. Review the integration guides (delivery_api_integration_guide.md and payment_integration_guide.md)
3. Check Stripe/Uber Direct documentation
4. Contact Stripe/Uber Direct support
5. Review error logs in backend server

---

**Version:** 1.0  
**Last Updated:** October 2, 2025  
**App:** The Ivory Tier
