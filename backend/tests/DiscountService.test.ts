/**
 * Unit tests for DiscountService
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { Store } from '../src/services/Store';
import { DiscountService } from '../src/services/DiscountService';
import { OrderService } from '../src/services/OrderService';
import { CartService } from '../src/services/CartService';
import { CartItem } from '../src/types';

describe('DiscountService', () => {
  let store: Store;
  let discountService: DiscountService;
  let cartService: CartService;
  let orderService: OrderService;

  beforeEach(() => {
    store = new Store(3);
    discountService = new DiscountService(store);
    cartService = new CartService(store);
    orderService = new OrderService(store);
  });

  describe('generateDiscountCodeIfEligible', () => {
    it('should return null when not eligible (no orders)', () => {
      const code = discountService.generateDiscountCodeIfEligible();
      expect(code).toBeNull();
    });

    it('should return null when not at nth order', () => {
      // Create 2 orders (not enough for 3rd order)
      for (let i = 0; i < 2; i++) {
        const userId = `user${i}`;
        const items: CartItem[] = [
          { productId: 'prod1', name: 'Product 1', price: 10, quantity: 1 },
        ];
        cartService.addItemsToCart(userId, items);
        orderService.checkout(userId);
      }

      const code = discountService.generateDiscountCodeIfEligible();
      expect(code).toBeNull();
    });

    it('should generate code at nth order', () => {
      // Create 3 orders
      for (let i = 0; i < 3; i++) {
        const userId = `user${i}`;
        const items: CartItem[] = [
          { productId: 'prod1', name: 'Product 1', price: 10, quantity: 1 },
        ];
        cartService.addItemsToCart(userId, items);
        orderService.checkout(userId);
      }

      const code = discountService.generateDiscountCodeIfEligible();
      expect(code).not.toBeNull();
      expect(code?.code).toBeDefined();
      expect(code?.percentage).toBe(10);
      expect(code?.usedBy).toEqual([]);
    });

    it('should allow generating multiple codes if eligible (stacking)', () => {
      // Create 6 orders (should allow 2 codes)
      for (let i = 0; i < 6; i++) {
        const userId = `user${i}`;
        const items: CartItem[] = [
          { productId: 'prod1', name: 'Product 1', price: 10, quantity: 1 },
        ];
        cartService.addItemsToCart(userId, items);
        orderService.checkout(userId);
      }

      // Generate first code
      const code1 = discountService.generateDiscountCodeIfEligible();
      expect(code1).not.toBeNull();

      // Generate second code (stacking)
      const code2 = discountService.generateDiscountCodeIfEligible();
      expect(code2).not.toBeNull();
      expect(code2?.code).not.toBe(code1?.code);

      // Try to generate third (should fail)
      const code3 = discountService.generateDiscountCodeIfEligible();
      expect(code3).toBeNull();
    });
  });

  describe('validateDiscountCode', () => {
    it('should return false for non-existent code', () => {
      const isValid = discountService.validateDiscountCode('INVALID', 'user1');
      expect(isValid).toBe(false);
    });

    it('should return true for valid unused code', () => {
      store.addDiscountCode({
        code: 'VALID10',
        percentage: 10,
        createdAt: new Date(),
        usedBy: [],
      });

      const isValid = discountService.validateDiscountCode('VALID10', 'user1');
      expect(isValid).toBe(true);
    });

    it('should return false if user has already used the code', () => {
      const userId = 'user1';
      store.addDiscountCode({
        code: 'USED10',
        percentage: 10,
        createdAt: new Date(),
        usedBy: [userId], // User has already used it
      });

      const isValid = discountService.validateDiscountCode('USED10', userId);
      expect(isValid).toBe(false);
    });

    it('should return true for different user who has not used the code', () => {
      const userId1 = 'user1';
      const userId2 = 'user2';
      store.addDiscountCode({
        code: 'SHARED10',
        percentage: 10,
        createdAt: new Date(),
        usedBy: [userId1], // user1 has used it, but user2 hasn't
      });

      const isValid = discountService.validateDiscountCode('SHARED10', userId2);
      expect(isValid).toBe(true);
    });
  });
});

