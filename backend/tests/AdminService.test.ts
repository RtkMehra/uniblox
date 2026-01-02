/**
 * Unit tests for AdminService
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { Store } from '../src/services/Store';
import { DiscountService } from '../src/services/DiscountService';
import { AdminService } from '../src/services/AdminService';
import { OrderService } from '../src/services/OrderService';
import { CartService } from '../src/services/CartService';
import { CartItem } from '../src/types';

describe('AdminService', () => {
  let store: Store;
  let discountService: DiscountService;
  let adminService: AdminService;
  let cartService: CartService;
  let orderService: OrderService;

  beforeEach(() => {
    store = new Store(3);
    discountService = new DiscountService(store);
    adminService = new AdminService(store, discountService);
    cartService = new CartService(store);
    orderService = new OrderService(store);
  });

  describe('generateDiscountCode', () => {
    it('should return failure message when not eligible', () => {
      const result = adminService.generateDiscountCode();
      expect(result.success).toBe(false);
      expect(result.message).toContain('Discount code will be available');
    });

    it('should generate code when eligible', () => {
      // Create 3 orders
      for (let i = 0; i < 3; i++) {
        const userId = `user${i}`;
        const items: CartItem[] = [
          { productId: 'prod1', name: 'Product 1', price: 10, quantity: 1 },
        ];
        cartService.addItemsToCart(userId, items);
        orderService.checkout(userId);
      }

      const result = adminService.generateDiscountCode();
      expect(result.success).toBe(true);
      expect(result.code).toBeDefined();
      expect(result.message).toContain('generated successfully');
    });
  });

  describe('getStatistics', () => {
    it('should return empty statistics initially', () => {
      const stats = adminService.getStatistics();
      expect(stats.totalItemsPurchased).toBe(0);
      expect(stats.totalPurchaseAmount).toBe(0);
      expect(stats.discountCodes).toHaveLength(0);
      expect(stats.totalDiscountAmount).toBe(0);
      expect(stats.userPurchases).toHaveLength(0);
    });

    it('should calculate statistics correctly', () => {
      // Create orders with and without discounts
      const items1: CartItem[] = [
        { productId: 'prod1', name: 'Product 1', price: 10, quantity: 2 },
      ];
      cartService.addItemsToCart('user1', items1);
      orderService.checkout('user1');

      // Add discount and create order with discount
      store.addDiscountCode({
        code: 'DISCOUNT10',
        percentage: 10,
        createdAt: new Date(),
        usedBy: [],
      });

      const items2: CartItem[] = [
        { productId: 'prod2', name: 'Product 2', price: 100, quantity: 1 },
      ];
      cartService.addItemsToCart('user2', items2);
      orderService.checkout('user2', 'DISCOUNT10');

      const stats = adminService.getStatistics();
      expect(stats.totalItemsPurchased).toBe(3); // 2 + 1
      expect(stats.totalPurchaseAmount).toBe(110); // 20 + 90
      expect(stats.totalDiscountAmount).toBe(10); // 0 + 10
      expect(stats.discountCodes).toHaveLength(1);
      expect(stats.userPurchases).toHaveLength(2);
      expect(stats.userPurchases[0].userId).toBe('user2'); // Sorted by amount descending
      expect(stats.userPurchases[0].totalPurchaseAmount).toBe(90);
      expect(stats.userPurchases[1].userId).toBe('user1');
      expect(stats.userPurchases[1].totalPurchaseAmount).toBe(20);
    });
  });
});

