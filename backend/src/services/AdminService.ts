/**
 * Service for admin operations
 */
import { Statistics } from '../types';
import { Store } from './Store';
import { DiscountService } from './DiscountService';

export class AdminService {
  constructor(
    private store: Store,
    private discountService: DiscountService
  ) { }

  /**
   * Generate discount code if nth order condition is satisfied
   */
  generateDiscountCode(): { success: boolean; code?: string; message: string } {
    const discountCode = this.discountService.generateDiscountCodeIfEligible();

    if (discountCode) {
      return {
        success: true,
        code: discountCode.code,
        message: `Discount code ${discountCode.code} generated successfully`,
      };
    }

    const orderCount = this.store.getOrderCounter();
    const nthOrder = this.getNthOrder();
    const nextEligibleOrder = Math.ceil((orderCount + 1) / nthOrder) * nthOrder;

    return {
      success: false,
      message: `Discount code will be available after order #${nextEligibleOrder}. Current order count: ${orderCount}`,
    };
  }

  /**
   * Get store statistics
   */
  getStatistics(): Statistics {
    return this.store.getStatistics();
  }

  /**
   * Get the nth order value (from environment or default)
   */
  private getNthOrder(): number {
    // This would typically come from config, but for simplicity using a default
    // In a real app, this would be injected or from env
    return parseInt(process.env.NTH_ORDER || '3', 10);
  }
}

