import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useBasket } from '../context/BasketContext';

const { width, height } = Dimensions.get('window');

const HamburgerMenu = ({ navigation, currentRoute }) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [slideAnim] = useState(new Animated.Value(-width));
  const { totalItems } = useBasket();

  const openMenu = () => {
    setIsMenuVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeMenu = () => {
    Animated.timing(slideAnim, {
      toValue: -width,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsMenuVisible(false);
    });
  };

  const navigateToScreen = (screenName) => {
    closeMenu();
    setTimeout(() => {
      navigation.navigate(screenName);
    }, 300);
  };

  const menuItems = [
    { 
      title: 'Home', 
      icon: 'home-outline', 
      screen: 'Home',
      isActive: currentRoute === 'Home'
    },
    { 
      title: 'Our Products', 
      icon: 'restaurant-outline', 
      screen: 'Products',
      isActive: currentRoute === 'Products'
    },
    { 
      title: 'View Basket', 
      icon: 'basket-outline', 
      screen: 'Basket',
      isActive: currentRoute === 'Basket',
      badge: totalItems > 0 ? totalItems : null
    },
    { 
      title: 'Contact Us', 
      icon: 'call-outline', 
      screen: 'ContactUs',
      isActive: currentRoute === 'ContactUs'
    },
  ];

  return (
    <>
      {/* Hamburger Menu Button */}
      <TouchableOpacity
        style={styles.hamburgerButton}
        onPress={openMenu}
        activeOpacity={0.7}
      >
        <Ionicons name="menu" size={24} color="#FFFFFF" />
        {totalItems > 0 && (
          <View style={styles.basketBadge}>
            <Text style={styles.basketBadgeText}>{totalItems}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Menu Modal */}
      <Modal
        visible={isMenuVisible}
        transparent={true}
        animationType="none"
        onRequestClose={closeMenu}
      >
        <View style={styles.modalContainer}>
          {/* Backdrop */}
          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={closeMenu}
          />
          
          {/* Menu Panel */}
          <Animated.View
            style={[
              styles.menuPanel,
              {
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            <SafeAreaView style={styles.menuContent}>
              {/* Menu Header */}
              <LinearGradient
                colors={['#8B4513', '#D2691E']}
                style={styles.menuHeader}
              >
                <Text style={styles.menuTitle}>Nigerian Food App</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={closeMenu}
                >
                  <Ionicons name="close" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </LinearGradient>

              {/* Menu Items */}
              <View style={styles.menuItems}>
                {menuItems.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.menuItem,
                      item.isActive && styles.activeMenuItem
                    ]}
                    onPress={() => navigateToScreen(item.screen)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.menuItemContent}>
                      <Ionicons
                        name={item.icon}
                        size={22}
                        color={item.isActive ? '#8B4513' : '#666'}
                      />
                      <Text
                        style={[
                          styles.menuItemText,
                          item.isActive && styles.activeMenuItemText
                        ]}
                      >
                        {item.title}
                      </Text>
                    </View>
                    {item.badge && (
                      <View style={styles.menuBadge}>
                        <Text style={styles.menuBadgeText}>{item.badge}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Menu Footer */}
              <View style={styles.menuFooter}>
                <Text style={styles.footerText}>
                  Authentic Nigerian Cuisine
                </Text>
                <Text style={styles.footerSubtext}>
                  Making your party unforgettable
                </Text>
              </View>
            </SafeAreaView>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  hamburgerButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  basketBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#8B4513',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  basketBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  menuPanel: {
    width: width * 0.8,
    maxWidth: 300,
    backgroundColor: '#FFFFFF',
    height: height,
  },
  menuContent: {
    flex: 1,
  },
  menuHeader: {
    paddingHorizontal: 20,
    paddingVertical: 25,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuItems: {
    flex: 1,
    paddingTop: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  activeMenuItem: {
    backgroundColor: '#FFF5F0',
    borderRightWidth: 3,
    borderRightColor: '#8B4513',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuItemText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 15,
    fontWeight: '500',
  },
  activeMenuItemText: {
    color: '#8B4513',
    fontWeight: '600',
  },
  menuBadge: {
    backgroundColor: '#8B4513',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  menuFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});

export default HamburgerMenu;
