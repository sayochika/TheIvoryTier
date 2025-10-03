import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Dimensions,
  StatusBar,
  SafeAreaView,
  Animated,
  Modal,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useBasket } from '../context/BasketContext';
import HamburgerMenu from '../components/HamburgerMenu';

const { width, height } = Dimensions.get('window');

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const ProductDetailScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const { addToBasket, getItemQuantity } = useBasket();
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [hasAddedToBasket, setHasAddedToBasket] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [showQuantityModal, setShowQuantityModal] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const scrollViewRef = useRef(null);
  const currentRoute = route?.name || 'ProductDetail';

  const quantityOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const currentBasketQuantity = getItemQuantity(product.id);

  useEffect(() => {
    // Check if user has already added items to basket
    if (currentBasketQuantity > 0) {
      setHasAddedToBasket(true);
    }
  }, [currentBasketQuantity]);

  const handleQuantityChange = (quantity) => {
    setSelectedQuantity(quantity);
    setShowQuantityModal(false);
  };

  const sendPushNotification = async () => {
    try {
      // Request permissions for notifications
      const { status } = await Notifications.requestPermissionsAsync();
      
      if (status === 'granted') {
        // Schedule notification
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '🛒 Added to Basket!',
            body: `${selectedQuantity} units of ${product.name} added successfully`,
            data: { 
              productId: product.id,
              productName: product.name,
              quantity: selectedQuantity 
            },
          },
          trigger: null, // Show immediately
        });

        // Show notification for 5 seconds
        setTimeout(async () => {
          await Notifications.dismissAllNotificationsAsync();
        }, 5000); // 5 seconds = 5,000 milliseconds
      }
    } catch (error) {
      console.log('Notification error:', error);
    }
  };

  const showInAppNotification = () => {
    setShowNotification(true);
    
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Hide notification after 5 seconds (for in-app notification)
    setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setShowNotification(false);
      });
    }, 5000);
  };

  const handleAddToBasket = async () => {
    addToBasket(product, selectedQuantity);
    setHasAddedToBasket(true);
    
    // Send push notification
    await sendPushNotification();
    
    // Also show in-app notification briefly
    showInAppNotification();
    
    // Scroll to bottom to show the action buttons
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 300);
  };

  const handleContinueShopping = () => {
    navigation.navigate('Products');
  };

  const handleViewBasket = () => {
    navigation.navigate('Basket');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B4513" />
      
      {/* Hamburger Menu */}
      <HamburgerMenu navigation={navigation} currentRoute={currentRoute} />

      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
        {/* Product Image Header */}
        <View style={styles.imageContainer}>
          <Image source={product.image} style={styles.productImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.imageOverlay}
          />
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Product Info */}
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productCategory}>{product.category}</Text>
          <Text style={styles.productDescription}>{product.description}</Text>
          
          {currentBasketQuantity > 0 && (
            <View style={styles.basketInfo}>
              <Ionicons name="basket" size={16} color="#8B4513" />
              <Text style={styles.basketInfoText}>
                {currentBasketQuantity} {currentBasketQuantity === 1 ? 'unit' : 'units'} in basket
              </Text>
            </View>
          )}
        </View>

        {/* Quantity Selection */}
        <View style={styles.quantityContainer}>
          <LinearGradient
            colors={['#8B4513', '#D2691E']}
            style={styles.quantityHeader}
          >
            <Text style={styles.quantityTitle}>Select Quantity</Text>
            <Text style={styles.quantitySubtitle}>Choose from 1 to 9 cakes</Text>
          </LinearGradient>

          <View style={styles.quantityContent}>
            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Quantity:</Text>
              <TouchableOpacity
                style={styles.quantitySelector}
                onPress={() => setShowQuantityModal(true)}
                activeOpacity={0.7}
              >
                <Text style={styles.quantitySelectorText}>
                  {selectedQuantity} {selectedQuantity === 1 ? 'cake' : 'cakes'}
                </Text>
                <Ionicons name="chevron-down" size={24} color="#8B4513" />
              </TouchableOpacity>
            </View>

            <View style={styles.selectedQuantityDisplay}>
              <Text style={styles.selectedLabel}>Selected:</Text>
              <Text style={styles.selectedValue}>{selectedQuantity} {selectedQuantity === 1 ? 'cake' : 'cakes'}</Text>
            </View>
          </View>

          {/* Quantity Selection Modal */}
          <Modal
            visible={showQuantityModal}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setShowQuantityModal(false)}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setShowQuantityModal(false)}
            >
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Select Quantity</Text>
                  <TouchableOpacity
                    onPress={() => setShowQuantityModal(false)}
                    style={styles.modalCloseButton}
                  >
                    <Ionicons name="close" size={28} color="#666" />
                  </TouchableOpacity>
                </View>

                <FlatList
                  data={quantityOptions}
                  keyExtractor={(item) => item.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.quantityOption,
                        selectedQuantity === item && styles.quantityOptionSelected
                      ]}
                      onPress={() => handleQuantityChange(item)}
                      activeOpacity={0.7}
                    >
                      <Text style={[
                        styles.quantityOptionText,
                        selectedQuantity === item && styles.quantityOptionTextSelected
                      ]}>
                        {item} {item === 1 ? 'cake' : 'cakes'}
                      </Text>
                      {selectedQuantity === item && (
                        <Ionicons name="checkmark-circle" size={24} color="#8B4513" />
                      )}
                    </TouchableOpacity>
                  )}
                />
              </View>
            </TouchableOpacity>
          </Modal>
        </View>

        {/* In-App Success Notification (Brief) */}
        {showNotification && (
          <Animated.View
            style={[
              styles.inAppNotification,
              { opacity: fadeAnim }
            ]}
          >
            <View style={styles.notificationContent}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              <Text style={styles.notificationText}>
                Added {selectedQuantity} units to basket!
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonsContainer}>
          {/* Add to Basket Button - Always visible */}
          <TouchableOpacity
            style={styles.addToBasketButton}
            onPress={handleAddToBasket}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#8B4513', '#D2691E']}
              style={styles.addToBasketGradient}
            >
              <Ionicons name="basket" size={20} color="#FFFFFF" />
              <Text style={styles.addToBasketText}>ADD TO BASKET</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Persistent Action Buttons - Show after first add to basket */}
          {hasAddedToBasket && (
            <View style={styles.persistentButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.continueButton]}
                onPress={handleContinueShopping}
                activeOpacity={0.8}
              >
                <Text style={styles.continueButtonText}>CONTINUE SHOPPING</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.basketButton]}
                onPress={handleViewBasket}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#8B4513', '#D2691E']}
                  style={styles.basketButtonGradient}
                >
                  <Text style={styles.basketButtonText}>VIEW BASKET</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  imageContainer: {
    position: 'relative',
    height: height * 0.3,
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  backButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  productCategory: {
    fontSize: 16,
    color: '#8B4513',
    fontWeight: '600',
    marginBottom: 12,
  },
  productDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  basketInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  basketInfoText: {
    fontSize: 12,
    color: '#8B4513',
    fontWeight: '600',
    marginLeft: 5,
  },
  quantityContainer: {
    margin: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  quantityHeader: {
    padding: 20,
    alignItems: 'center',
  },
  quantityTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  quantitySubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  quantityContent: {
    padding: 20,
  },
  pickerContainer: {
    marginBottom: 20,
  },
  pickerLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  quantitySelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#8B4513',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  quantitySelectorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '70%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    padding: 5,
  },
  quantityOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  quantityOptionSelected: {
    backgroundColor: '#FFF8F0',
  },
  quantityOptionText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
  },
  quantityOptionTextSelected: {
    fontSize: 18,
    color: '#8B4513',
    fontWeight: 'bold',
  },
  selectedQuantityDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  selectedLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  selectedValue: {
    fontSize: 18,
    color: '#8B4513',
    fontWeight: 'bold',
  },
  inAppNotification: {
    marginHorizontal: 20,
    marginBottom: 10,
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    padding: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  buttonsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  addToBasketButton: {
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 15,
  },
  addToBasketGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 25,
  },
  addToBasketText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 8,
    letterSpacing: 1,
  },
  persistentButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    borderRadius: 25,
    marginHorizontal: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  continueButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#8B4513',
  },
  continueButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#8B4513',
    textAlign: 'center',
    paddingVertical: 12,
  },
  basketButton: {
    overflow: 'hidden',
  },
  basketButtonGradient: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  basketButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default ProductDetailScreen;
