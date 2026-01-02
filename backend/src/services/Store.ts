/**
 * In-memory store for the e-commerce application
 * Stores carts, orders, discount codes, and order counter
 */
import { Cart, Order, DiscountCode, Statistics, UserPurchase } from '../types';

export class Store {
  private carts: Map<string, Cart> = new Map();
  private orders: Order[] = [];
  private discountCodes: DiscountCode[] = [];
  private orderCounter: number = 0;
  private readonly nthOrder: number;

  constructor(nthOrder: number = 3) {
    this.nthOrder = nthOrder;
  }

  // Cart operations
  getCart(userId: string): Cart | undefined {
    return this.carts.get(userId);
  }

  createOrUpdateCart(cart: Cart): void {
    this.carts.set(cart.userId, cart);
  }

  deleteCart(userId: string): void {
    this.carts.delete(userId);
  }

  // Order operations
  createOrder(order: Order): void {
    this.orders.push(order);
    this.orderCounter++;
  }

  getAllOrders(): Order[] {
    return [...this.orders];
  }

  getOrdersByUserId(userId: string): Order[] {
    return this.orders.filter((order) => order.userId === userId);
  }

  getOrderCounter(): number {
    return this.orderCounter;
  }

  // Discount code operations
  addDiscountCode(discountCode: DiscountCode): void {
    this.discountCodes.push(discountCode);
  }

  getDiscountCode(code: string): DiscountCode | undefined {
    return this.discountCodes.find((dc) => dc.code === code);
  }

  getAllDiscountCodes(): DiscountCode[] {
    return [...this.discountCodes];
  }


  // Check if it's time to generate a new discount code
  shouldGenerateDiscountCode(): boolean {
    return this.getAvailableCouponsToGenerate() > 0;
  }

  // Calculate how many coupons are available to generate based on order count
  getAvailableCouponsToGenerate(): number {
    const earnedCoupons = Math.floor(this.orderCounter / this.nthOrder);
    return Math.max(0, earnedCoupons - this.discountCodes.length);
  }

  getNthOrder(): number {
    return this.nthOrder;
  }

  // Get available (unused) discount code
  getAvailableDiscountCode(): DiscountCode | undefined {
    return this.discountCodes.find((dc) => dc.usedBy.length === 0);
  }

  // Check if user has used a discount code
  hasUserUsedDiscountCode(code: string, userId: string): boolean {
    const discountCode = this.getDiscountCode(code);
    return discountCode ? discountCode.usedBy.includes(userId) : false;
  }

  // Mark discount code as used by a specific user
  markDiscountCodeAsUsedByUser(code: string, userId: string): void {
    const discountCode = this.getDiscountCode(code);
    if (discountCode && !discountCode.usedBy.includes(userId)) {
      discountCode.usedBy.push(userId);
    }
  }

  // Statistics
  getStatistics(): Statistics {
    const totalItemsPurchased = this.orders.reduce(
      (sum, order) =>
        sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    );

    const totalPurchaseAmount = this.orders.reduce(
      (sum, order) => sum + order.total,
      0
    );

    const totalDiscountAmount = this.orders.reduce(
      (sum, order) => sum + order.discount,
      0
    );

    // Group orders by userId
    const userOrdersMap = new Map<string, Order[]>();
    this.orders.forEach((order) => {
      const userOrders = userOrdersMap.get(order.userId) || [];
      userOrders.push(order);
      userOrdersMap.set(order.userId, userOrders);
    });

    // Calculate user purchases
    const userPurchases: UserPurchase[] = Array.from(userOrdersMap.entries()).map(
      ([userId, orders]) => {
        const totalItemsPurchased = orders.reduce(
          (sum, order) =>
            sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
          0
        );
        const totalPurchaseAmount = orders.reduce(
          (sum, order) => sum + order.total,
          0
        );
        const totalDiscountAmount = orders.reduce(
          (sum, order) => sum + order.discount,
          0
        );

        return {
          userId,
          orders,
          totalItemsPurchased,
          totalPurchaseAmount,
          totalDiscountAmount,
        };
      }
    );

    // Sort by total purchase amount (descending)
    userPurchases.sort((a, b) => b.totalPurchaseAmount - a.totalPurchaseAmount);

    return {
      totalItemsPurchased,
      totalPurchaseAmount,
      discountCodes: this.getAllDiscountCodes(),
      totalDiscountAmount,
      userPurchases,
      orderCounter: this.orderCounter,
      nthOrder: this.nthOrder,
      availableCouponsToGenerate: this.getAvailableCouponsToGenerate(),
    };
  }

  // Reset store (useful for testing)
  reset(): void {
    this.carts.clear();
    this.orders = [];
    this.discountCodes = [];
    this.orderCounter = 0;
  }
}

