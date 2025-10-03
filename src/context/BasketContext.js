import React, { createContext, useContext, useReducer } from 'react';

// Initial state
const initialState = {
  items: [],
  totalItems: 0,
  totalAmount: 0,
  deliveryCost: 0,
  deliveryDetails: null,
};

// Action types
const BASKET_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_BASKET: 'CLEAR_BASKET',
  SET_DELIVERY_COST: 'SET_DELIVERY_COST',
  SET_DELIVERY_DETAILS: 'SET_DELIVERY_DETAILS',
};

// Reducer function
const basketReducer = (state, action) => {
  switch (action.type) {
    case BASKET_ACTIONS.ADD_ITEM: {
      const { product, quantity } = action.payload;
      const existingItemIndex = state.items.findIndex(item => item.id === product.id);
      
      let updatedItems;
      if (existingItemIndex >= 0) {
        // Update existing item quantity
        updatedItems = state.items.map((item, index) => 
          index === existingItemIndex 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Add new item
        updatedItems = [...state.items, { ...product, quantity }];
      }
      
      const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
      
      return {
        ...state,
        items: updatedItems,
        totalItems,
      };
    }
    
    case BASKET_ACTIONS.REMOVE_ITEM: {
      const { productId } = action.payload;
      const updatedItems = state.items.filter(item => item.id !== productId);
      const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
      
      return {
        ...state,
        items: updatedItems,
        totalItems,
      };
    }
    
    case BASKET_ACTIONS.UPDATE_QUANTITY: {
      const { productId, quantity } = action.payload;
      const updatedItems = state.items.map(item => 
        item.id === productId ? { ...item, quantity } : item
      );
      const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
      
      return {
        ...state,
        items: updatedItems,
        totalItems,
      };
    }
    
    case BASKET_ACTIONS.SET_DELIVERY_COST: {
      const { deliveryCost } = action.payload;
      return {
        ...state,
        deliveryCost,
      };
    }
    
    case BASKET_ACTIONS.SET_DELIVERY_DETAILS: {
      const { deliveryDetails } = action.payload;
      return {
        ...state,
        deliveryDetails,
      };
    }
    
    case BASKET_ACTIONS.CLEAR_BASKET: {
      return initialState;
    }
    
    default:
      return state;
  }
};

// Create context
const BasketContext = createContext();

// Provider component
export const BasketProvider = ({ children }) => {
  const [state, dispatch] = useReducer(basketReducer, initialState);
  
  const addToBasket = (product, quantity) => {
    dispatch({
      type: BASKET_ACTIONS.ADD_ITEM,
      payload: { product, quantity },
    });
  };
  
  const removeFromBasket = (productId) => {
    dispatch({
      type: BASKET_ACTIONS.REMOVE_ITEM,
      payload: { productId },
    });
  };
  
  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromBasket(productId);
    } else {
      dispatch({
        type: BASKET_ACTIONS.UPDATE_QUANTITY,
        payload: { productId, quantity },
      });
    }
  };
  
  const clearBasket = () => {
    dispatch({ type: BASKET_ACTIONS.CLEAR_BASKET });
  };
  
  const getItemQuantity = (productId) => {
    const item = state.items.find(item => item.id === productId);
    return item ? item.quantity : 0;
  };
  
  const getTotalPrice = () => {
    return state.items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  };
  
  const getGrandTotal = () => {
    const itemsTotal = getTotalPrice();
    return itemsTotal + state.deliveryCost;
  };
  
  const setDeliveryCost = (cost) => {
    dispatch({
      type: BASKET_ACTIONS.SET_DELIVERY_COST,
      payload: { deliveryCost: cost },
    });
  };
  
  const setDeliveryDetails = (details) => {
    dispatch({
      type: BASKET_ACTIONS.SET_DELIVERY_DETAILS,
      payload: { deliveryDetails: details },
    });
  };
  
  const value = {
    ...state,
    addToBasket,
    removeFromBasket,
    updateQuantity,
    clearBasket,
    getItemQuantity,
    getTotalPrice,
    getGrandTotal,
    setDeliveryCost,
    setDeliveryDetails,
  };
  
  return (
    <BasketContext.Provider value={value}>
      {children}
    </BasketContext.Provider>
  );
};

// Custom hook to use basket context
export const useBasket = () => {
  const context = useContext(BasketContext);
  if (!context) {
    throw new Error('useBasket must be used within a BasketProvider');
  }
  return context;
};

export default BasketContext;
