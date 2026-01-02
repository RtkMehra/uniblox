/**
 * API service for communicating with the backend
 */
import axios from 'axios';
import { Cart, CartItem, Order, Statistics } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const cartApi = {
  /**
   * Add items to cart
   */
  addItems: async (userId: string, items: CartItem[]): Promise<Cart> => {
    const response = await api.post<Cart>('/cart/items', { userId, items });
    return response.data;
  },

  /**
   * Update item quantity
   */
  updateItem: async (userId: string, productId: string, quantity: number): Promise<Cart> => {
    const response = await api.put<Cart>('/cart/items', { userId, productId, quantity });
    return response.data;
  },

  /**
   * Get user's cart
   */
  getCart: async (userId: string): Promise<Cart> => {
    const response = await api.get<Cart>('/cart', { params: { userId } });
    return response.data;
  },

  /**
   * Apply discount code to cart
   */
  applyDiscount: async (userId: string, discountCode: string): Promise<Cart> => {
    const response = await api.post<Cart>('/cart/discount', {
      userId,
      discountCode,
    });
    return response.data;
  },

  /**
   * Remove discount code from cart
   */
  removeDiscount: async (userId: string): Promise<Cart> => {
    const response = await api.delete<Cart>('/cart/discount', {
      params: { userId },
    });
    return response.data;
  },
};

export const checkoutApi = {
  /**
   * Process checkout
   */
  checkout: async (
    userId: string,
    discountCode?: string
  ): Promise<Order> => {
    const response = await api.post<Order>('/checkout', {
      userId,
      discountCode,
    });
    return response.data;
  },

  /**
   * Get user's order history
   */
  getUserOrders: async (userId: string): Promise<Order[]> => {
    const response = await api.get<Order[]>('/checkout/orders', {
      params: { userId },
    });
    return response.data;
  },
};

export const adminApi = {
  /**
   * Generate discount code
   */
  generateDiscountCode: async (): Promise<{
    success: boolean;
    code?: string;
    message: string;
  }> => {
    const response = await api.post('/admin/discount/generate');
    return response.data;
  },

  /**
   * Get store statistics
   */
  getStatistics: async (): Promise<Statistics> => {
    const response = await api.get<Statistics>('/admin/statistics');
    return response.data;
  },
};

