// src/firebase/database.js
// Database structure and helper functions

import { ref, set, get, update, push, onValue, off, query, orderByChild, equalTo } from 'firebase/database';
import { database } from './config';

// ============================================
// DATABASE STRUCTURE
// ============================================
/*
users/
  {userId}/
    email: string
    role: "student" | "supplier" | "driver"
    createdAt: timestamp
    
    // Student-specific
    firstName: string
    lastName: string
    phone: string
    major: string
    zone: string
    address: string
    
    // Supplier-specific
    shopName: string
    shopMajor: string (Engineering, Chemistry, etc.)
    shopZone: string
    shopAddress: string
    
    // Driver-specific
    firstName: string
    lastName: string
    phone: string
    vehicle: string

items/
  {itemId}/
    supplierId: string
    name: string
    description: string
    price: number
    quantity: number
    major: string
    createdAt: timestamp

orders/
  {orderId}/
    studentId: string
    supplierId: string
    driverId: string (null initially)
    status: "pending" | "confirmed" | "assigned" | "picked_up" | "delivered" | "completed" | "cancelled"
    
    items: [{
      itemId: string
      name: string
      price: number
      quantity: number
    }]
    
    subtotal: number
    deliveryFee: number
    totalAmount: number
    
    studentZone: string
    studentAddress: string
    supplierZone: string
    supplierAddress: string
    
    createdAt: timestamp
    confirmedAt: timestamp
    assignedAt: timestamp
    pickedUpAt: timestamp
    deliveredAt: timestamp
    completedAt: timestamp
*/

// ============================================
// USER FUNCTIONS
// ============================================

export const createUser = async (userId, userData) => {
  try {
    await set(ref(database, `users/${userId}`), {
      ...userData,
      createdAt: Date.now()
    });
    return { success: true };
  } catch (error) {
    console.error('Error creating user:', error);
    return { success: false, error: error.message };
  }
};

export const getUser = async (userId) => {
  try {
    const snapshot = await get(ref(database, `users/${userId}`));
    if (snapshot.exists()) {
      return { success: true, data: snapshot.val() };
    }
    return { success: false, error: 'User not found' };
  } catch (error) {
    console.error('Error getting user:', error);
    return { success: false, error: error.message };
  }
};

export const updateUser = async (userId, updates) => {
  try {
    await update(ref(database, `users/${userId}`), updates);
    return { success: true };
  } catch (error) {
    console.error('Error updating user:', error);
    return { success: false, error: error.message };
  }
};

// ============================================
// ITEM FUNCTIONS
// ============================================

export const createItem = async (supplierId, itemData) => {
  try {
    const itemsRef = ref(database, 'items');
    const newItemRef = push(itemsRef);
    
    await set(newItemRef, {
      ...itemData,
      supplierId,
      createdAt: Date.now()
    });
    
    return { success: true, itemId: newItemRef.key };
  } catch (error) {
    console.error('Error creating item:', error);
    return { success: false, error: error.message };
  }
};

export const getSupplierItems = async (supplierId) => {
  try {
    const itemsRef = ref(database, 'items');
    const supplierQuery = query(itemsRef, orderByChild('supplierId'), equalTo(supplierId));
    
    const snapshot = await get(supplierQuery);
    const items = [];
    
    if (snapshot.exists()) {
      snapshot.forEach((child) => {
        items.push({
          id: child.key,
          ...child.val()
        });
      });
    }
    
    return { success: true, data: items };
  } catch (error) {
    console.error('Error getting supplier items:', error);
    return { success: false, error: error.message };
  }
};

export const getItemsByMajor = async (major) => {
  try {
    const itemsRef = ref(database, 'items');
    const majorQuery = query(itemsRef, orderByChild('major'), equalTo(major));
    
    const snapshot = await get(majorQuery);
    const items = [];
    
    if (snapshot.exists()) {
      snapshot.forEach((child) => {
        items.push({
          id: child.key,
          ...child.val()
        });
      });
    }
    
    return { success: true, data: items };
  } catch (error) {
    console.error('Error getting items by major:', error);
    return { success: false, error: error.message };
  }
};

export const searchItems = async (searchTerm) => {
  try {
    const itemsRef = ref(database, 'items');
    const snapshot = await get(itemsRef);
    const items = [];
    
    if (snapshot.exists()) {
      snapshot.forEach((child) => {
        const item = child.val();
        if (item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.description?.toLowerCase().includes(searchTerm.toLowerCase())) {
          items.push({
            id: child.key,
            ...item
          });
        }
      });
    }
    
    return { success: true, data: items };
  } catch (error) {
    console.error('Error searching items:', error);
    return { success: false, error: error.message };
  }
};

export const updateItem = async (itemId, updates) => {
  try {
    await update(ref(database, `items/${itemId}`), updates);
    return { success: true };
  } catch (error) {
    console.error('Error updating item:', error);
    return { success: false, error: error.message };
  }
};

// ============================================
// ORDER FUNCTIONS
// ============================================

export const createOrder = async (orderData) => {
  try {
    const ordersRef = ref(database, 'orders');
    const newOrderRef = push(ordersRef);
    
    await set(newOrderRef, {
      ...orderData,
      status: 'pending',
      driverId: null,
      createdAt: Date.now()
    });
    
    return { success: true, orderId: newOrderRef.key };
  } catch (error) {
    console.error('Error creating order:', error);
    return { success: false, error: error.message };
  }
};

export const getOrder = async (orderId) => {
  try {
    const snapshot = await get(ref(database, `orders/${orderId}`));
    if (snapshot.exists()) {
      return { success: true, data: { id: orderId, ...snapshot.val() } };
    }
    return { success: false, error: 'Order not found' };
  } catch (error) {
    console.error('Error getting order:', error);
    return { success: false, error: error.message };
  }
};

export const updateOrderStatus = async (orderId, status, additionalData = {}) => {
  try {
    const updates = {
      status,
      ...additionalData
    };
    
    // Add timestamp for status changes
    if (status === 'confirmed') updates.confirmedAt = Date.now();
    if (status === 'assigned') updates.assignedAt = Date.now();
    if (status === 'picked_up') updates.pickedUpAt = Date.now();
    if (status === 'delivered') updates.deliveredAt = Date.now();
    if (status === 'completed') updates.completedAt = Date.now();
    
    await update(ref(database, `orders/${orderId}`), updates);
    return { success: true };
  } catch (error) {
    console.error('Error updating order status:', error);
    return { success: false, error: error.message };
  }
};

export const assignDriver = async (orderId, driverId) => {
  try {
    await update(ref(database, `orders/${orderId}`), {
      driverId,
      status: 'assigned',
      assignedAt: Date.now()
    });
    return { success: true };
  } catch (error) {
    console.error('Error assigning driver:', error);
    return { success: false, error: error.message };
  }
};

// ============================================
// REAL-TIME LISTENERS
// ============================================

// Listen to user's orders in real-time
export const listenToUserOrders = (userId, role, callback) => {
  const ordersRef = ref(database, 'orders');
  const fieldName = role === 'student' ? 'studentId' : 
                    role === 'supplier' ? 'supplierId' : 
                    'driverId';
  
  const userOrdersQuery = query(ordersRef, orderByChild(fieldName), equalTo(userId));
  
  onValue(userOrdersQuery, (snapshot) => {
    const orders = [];
    if (snapshot.exists()) {
      snapshot.forEach((child) => {
        orders.push({
          id: child.key,
          ...child.val()
        });
      });
    }
    callback(orders);
  });
  
  // Return cleanup function
  return () => off(userOrdersQuery);
};

// Listen to specific order in real-time
export const listenToOrder = (orderId, callback) => {
  const orderRef = ref(database, `orders/${orderId}`);
  
  onValue(orderRef, (snapshot) => {
    if (snapshot.exists()) {
      callback({
        id: orderId,
        ...snapshot.val()
      });
    } else {
      callback(null);
    }
  });
  
  return () => off(orderRef);
};

// Listen to all pending orders (for drivers)
export const listenToPendingOrders = (callback) => {
  const ordersRef = ref(database, 'orders');
  const pendingQuery = query(ordersRef, orderByChild('status'), equalTo('confirmed'));
  
  onValue(pendingQuery, (snapshot) => {
    const orders = [];
    if (snapshot.exists()) {
      snapshot.forEach((child) => {
        orders.push({
          id: child.key,
          ...child.val()
        });
      });
    }
    callback(orders);
  });
  
  return () => off(pendingQuery);
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

export const calculateDeliveryFee = (studentZone, supplierZone) => {
  // Base fee
  let fee = 150;
  
  // Add 50 EGP for each zone difference
  const zones = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5'];
  const studentZoneIndex = zones.indexOf(studentZone);
  const supplierZoneIndex = zones.indexOf(supplierZone);
  
  if (studentZoneIndex !== -1 && supplierZoneIndex !== -1) {
    const zoneDifference = Math.abs(studentZoneIndex - supplierZoneIndex);
    fee += zoneDifference * 50;
  }
  
  return fee;
};

export const getSuppliersByMajor = async (major) => {
  try {
    const usersRef = ref(database, 'users');
    const snapshot = await get(usersRef);
    const suppliers = [];
    
    if (snapshot.exists()) {
      snapshot.forEach((child) => {
        const user = child.val();
        if (user.role === 'supplier' && user.shopMajor === major) {
          suppliers.push({
            id: child.key,
            ...user
          });
        }
      });
    }
    
    return { success: true, data: suppliers };
  } catch (error) {
    console.error('Error getting suppliers:', error);
    return { success: false, error: error.message };
  }
};
