/**
 * Unit tests for OrderService
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { Store } from '../src/services/Store';
import { OrderService } from '../src/services/OrderService';
import { CartService } from '../src/services/CartService';
import { CartItem } from '../src/types';

describe('OrderService', () => {
  let store: Store;
  let cartService: CartService;
  let orderService: OrderService;

  beforeEach(() => {
    store = new Store(3);
    cartService = new CartService(store);
    orderService = new OrderService(store);
  });

  describe('checkout', () => {
    it('should return null for empty cart', () => {
      const order = orderService.checkout('user1');
      expect(order).toBeNull();
    });

    it('should create order without discount code', () => {
      const userId = 'user1';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 10, quantity: 2 },
        { productId: 'prod2', name: 'Product 2', price: 15, quantity: 1 },
      ];

      cartService.addItemsToCart(userId, items);
      const order = orderService.checkout(userId);

      expect(order).not.toBeNull();
      expect(order?.userId).toBe(userId);
      expect(order?.items).toHaveLength(2);
      expect(order?.subtotal).toBe(35);
      expect(order?.discount).toBe(0);
      expect(order?.total).toBe(35);
      expect(order?.discountCode).toBeUndefined();

      // Cart should be cleared
      const cart = cartService.getCart(userId);
      expect(cart).toBeNull();
    });

    it('should create order with valid discount code', () => {
      const userId = 'user1';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 100, quantity: 1 },
      ];

      // Add discount code
      store.addDiscountCode({
        code: 'DISCOUNT10',
        percentage: 10,
        createdAt: new Date(),
        usedBy: [],
      });

      cartService.addItemsToCart(userId, items);
      const order = orderService.checkout(userId, 'DISCOUNT10');

      expect(order).not.toBeNull();
      expect(order?.discountCode).toBe('DISCOUNT10');
      expect(order?.subtotal).toBe(100);
      expect(order?.discount).toBe(10);
      expect(order?.total).toBe(90);

      // Discount code should be marked as used by this user
      const discountCode = store.getDiscountCode('DISCOUNT10');
      expect(discountCode?.usedBy).toContain(userId);
      expect(discountCode?.usedBy.length).toBe(1);
    });

    it('should return null for invalid discount code', () => {
      const userId = 'user1';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 100, quantity: 1 },
      ];

      cartService.addItemsToCart(userId, items);
      const order = orderService.checkout(userId, 'INVALID');

      expect(order).toBeNull();
    });

    it('should return null if user has already used the discount code', () => {
      const userId = 'user1';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 100, quantity: 1 },
      ];

      // Add discount code that user has already used
      store.addDiscountCode({
        code: 'DISCOUNT10',
        percentage: 10,
        createdAt: new Date(),
        usedBy: [userId], // User has already used it
      });

      cartService.addItemsToCart(userId, items);
      const order = orderService.checkout(userId, 'DISCOUNT10');

      expect(order).toBeNull();
    });

    it('should allow different users to use the same discount code', () => {
      const userId1 = 'user1';
      const userId2 = 'user2';
      const items: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 100, quantity: 1 },
      ];

      // Add discount code
      store.addDiscountCode({
        code: 'DISCOUNT10',
        percentage: 10,
        createdAt: new Date(),
        usedBy: [],
      });

      // User1 uses the code
      cartService.addItemsToCart(userId1, items);
      const order1 = orderService.checkout(userId1, 'DISCOUNT10');
      expect(order1).not.toBeNull();
      expect(order1?.discountCode).toBe('DISCOUNT10');

      // User2 should also be able to use the same code
      cartService.addItemsToCart(userId2, items);
      const order2 = orderService.checkout(userId2, 'DISCOUNT10');
      expect(order2).not.toBeNull();
      expect(order2?.discountCode).toBe('DISCOUNT10');

      // Both users should be in the usedBy array
      const discountCode = store.getDiscountCode('DISCOUNT10');
      expect(discountCode?.usedBy).toContain(userId1);
      expect(discountCode?.usedBy).toContain(userId2);
      expect(discountCode?.usedBy.length).toBe(2);
    });
  });
});

