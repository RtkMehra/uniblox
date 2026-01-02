/**
 * Unit tests for CartService
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { Store } from '../src/services/Store';
import { CartService } from '../src/services/CartService';
import { CartItem } from '../src/types';

describe('CartService', () => {
  let store: Store;
  let cartService: CartService;

  beforeEach(() => {
    store = new Store(3);
    cartService = new CartService(store);
  });

  describe('addItemsToCart', () => {
    it('should create a new cart when user has no cart', () => {
      const userId = 'user1';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 10, quantity: 2 },
      ];

      const cart = cartService.addItemsToCart(userId, items);

      expect(cart.userId).toBe(userId);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].productId).toBe('prod1');
      expect(cart.items[0].quantity).toBe(2);
      expect(cart.subtotal).toBe(20);
      expect(cart.total).toBe(20);
    });

    it('should merge items with existing cart', () => {
      const userId = 'user1';
      const items1: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 10, quantity: 2 },
      ];
      const items2: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 10, quantity: 3 },
        { productId: 'prod2', name: 'Product 2', price: 15, quantity: 1 },
      ];

      cartService.addItemsToCart(userId, items1);
      const cart = cartService.addItemsToCart(userId, items2);

      expect(cart.items).toHaveLength(2);
      expect(cart.items.find((i) => i.productId === 'prod1')?.quantity).toBe(5);
      expect(cart.items.find((i) => i.productId === 'prod2')?.quantity).toBe(1);
      expect(cart.subtotal).toBe(65); // (10 * 5) + (15 * 1)
    });
  });

  describe('getCart', () => {
    it('should return null for non-existent cart', () => {
      const cart = cartService.getCart('user1');
      expect(cart).toBeNull();
    });

    it('should return cart with calculated totals', () => {
      const userId = 'user1';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 10, quantity: 2 },
        { productId: 'prod2', name: 'Product 2', price: 15, quantity: 1 },
      ];

      cartService.addItemsToCart(userId, items);
      const cart = cartService.getCart(userId);

      expect(cart).not.toBeNull();
      expect(cart?.subtotal).toBe(35);
      expect(cart?.total).toBe(35);
    });
  });

  describe('applyDiscountCode', () => {
    it('should throw error for non-existent cart', () => {
      expect(() => {
        cartService.applyDiscountCode('user1', 'DISCOUNT10');
      }).toThrow('Cart not found');
    });

    it('should apply valid discount code', () => {
      const userId = 'user1';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 100, quantity: 1 },
      ];

      // Add discount code to store
      store.addDiscountCode({
        code: 'DISCOUNT10',
        percentage: 10,
        createdAt: new Date(),
        usedBy: [],
      });

      cartService.addItemsToCart(userId, items);
      const cart = cartService.applyDiscountCode(userId, 'DISCOUNT10');

      expect(cart).not.toBeNull();
      expect(cart?.discountCode).toBe('DISCOUNT10');
      expect(cart?.subtotal).toBe(100);
      expect(cart?.discount).toBe(10);
      expect(cart?.total).toBe(90);
    });

    it('should throw error for invalid discount code', () => {
      const userId = 'user1';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 100, quantity: 1 },
      ];

      cartService.addItemsToCart(userId, items);
      expect(() => {
        cartService.applyDiscountCode(userId, 'INVALID');
      }).toThrow('Invalid discount code');
    });

    it('should throw error if discount code is already applied', () => {
      const userId = 'user1';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 100, quantity: 1 },
      ];

      // Add discount codes to store
      store.addDiscountCode({
        code: 'DISCOUNT10',
        percentage: 10,
        createdAt: new Date(),
        usedBy: [],
      });

      store.addDiscountCode({
        code: 'DISCOUNT20',
        percentage: 20,
        createdAt: new Date(),
        usedBy: [],
      });

      cartService.addItemsToCart(userId, items);
      cartService.applyDiscountCode(userId, 'DISCOUNT10');

      // Try to apply another discount code
      expect(() => {
        cartService.applyDiscountCode(userId, 'DISCOUNT20');
      }).toThrow('already applied');
    });
  });
});

