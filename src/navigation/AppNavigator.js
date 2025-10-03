import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import SplashScreen from '../screens/SplashScreen';
import HomeScreen from '../screens/HomeScreen';
import ProductsScreen from '../screens/ProductsScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import BasketScreen from '../screens/BasketScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import EnquiryFormScreen from '../screens/EnquiryFormScreen';
import ContactScreen from '../screens/ContactScreen';
import ContactUsScreen from '../screens/ContactUsScreen';
import PaymentScreen from '../screens/PaymentScreen';
import DeliveryOptionsScreen from '../screens/DeliveryOptionsScreen';
import OrderConfirmationScreen from '../screens/OrderConfirmationScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
          cardStyleInterpolator: ({ current, layouts }) => {
            return {
              cardStyle: {
                transform: [
                  {
                    translateX: current.progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [layouts.screen.width, 0],
                    }),
                  },
                ],
              },
            };
          },
        }}
      >
        <Stack.Screen 
          name="Splash" 
          component={SplashScreen}
          options={{
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="Products" 
          component={ProductsScreen}
        />
        <Stack.Screen 
          name="ProductDetail" 
          component={ProductDetailScreen}
        />
        <Stack.Screen 
          name="Basket" 
          component={BasketScreen}
        />
        <Stack.Screen 
          name="Checkout" 
          component={CheckoutScreen}
        />
        <Stack.Screen 
          name="EnquiryForm" 
          component={EnquiryFormScreen}
        />
        <Stack.Screen 
          name="Contact" 
          component={ContactScreen}
        />
        <Stack.Screen 
          name="ContactUs" 
          component={ContactUsScreen}
        />
        <Stack.Screen 
          name="Payment" 
          component={PaymentScreen}
        />
        <Stack.Screen 
          name="DeliveryOptions" 
          component={DeliveryOptionsScreen}
        />
        <Stack.Screen 
          name="OrderConfirmation" 
          component={OrderConfirmationScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
