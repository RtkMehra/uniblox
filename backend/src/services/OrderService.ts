/**
 * Service for managing order operations
 */
import { Order, Cart } from '../types';
import { Store } from './Store';

export class OrderService {
  constructor(private store: Store) {}

  /**
   * Process checkout and create an order
   * Validates discount code if provided
   */
  checkout(userId: string, discountCode?: string): Order | null {
    const cart = this.store.getCart(userId);
    if (!cart || cart.items.length === 0) {
      return null;
    }

    // Validate discount code if provided
    if (discountCode) {
      const code = this.store.getDiscountCode(discountCode);
      if (!code) {
        return null; // Invalid discount code
      }
      // Check if user has already used this discount code
      if (this.store.hasUserUsedDiscountCode(discountCode, userId)) {
        return null; // User has already used this discount code
      }
      cart.discountCode = discountCode;
    }

    // Calculate final totals
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    let discount = 0;
    if (cart.discountCode) {
      const code = this.store.getDiscountCode(cart.discountCode);
      if (code && !this.store.hasUserUsedDiscountCode(cart.discountCode, userId)) {
        discount = (subtotal * code.percentage) / 100;
        // Mark discount code as used by this user
        this.store.markDiscountCodeAsUsedByUser(cart.discountCode, userId);
      }
    }

    const total = subtotal - discount;

    // Create order
    const order: Order = {
      id: this.generateOrderId(),
      userId,
      items: cart.items.map((item) => ({ ...item })),
      subtotal,
      discount,
      total,
      discountCode: cart.discountCode,
      createdAt: new Date(),
    };

    // Save order
    this.store.createOrder(order);

    // Clear cart
    this.store.deleteCart(userId);

    return order;
  }

  /**
   * Get all orders
   */
  getAllOrders(): Order[] {
    return this.store.getAllOrders();
  }

  /**
   * Get orders for a specific user
   */
  getUserOrders(userId: string): Order[] {
    return this.store.getOrdersByUserId(userId);
  }

  /**
   * Generate unique order ID
   */
  private generateOrderId(): string {
    return `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

