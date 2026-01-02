/**
 * Service for managing discount code operations
 */
import { DiscountCode } from '../types';
import { Store } from './Store';

export class DiscountService {
  constructor(private store: Store) { }

  /**
   * Generate a new discount code if nth order condition is satisfied
   * Returns the discount code if generated, null otherwise
   */
  generateDiscountCodeIfEligible(): DiscountCode | null {


    // Check if we should generate a new discount code
    if (!this.store.shouldGenerateDiscountCode()) {
      return null; // Not eligible yet
    }

    // Generate new discount code
    const code = this.generateCode();
    const discountCode: DiscountCode = {
      code,
      percentage: 10, // 10% discount as per requirements
      createdAt: new Date(),
      usedBy: [], // No users have used it yet
    };

    this.store.addDiscountCode(discountCode);
    return discountCode;
  }

  /**
   * Validate if a discount code is valid and available for a user
   */
  validateDiscountCode(code: string, userId: string): boolean {
    const discountCode = this.store.getDiscountCode(code);
    if (!discountCode) {
      return false;
    }
    // Check if user has already used this code
    return !this.store.hasUserUsedDiscountCode(code, userId);
  }

  /**
   * Get all discount codes
   */
  getAllDiscountCodes(): DiscountCode[] {
    return this.store.getAllDiscountCodes();
  }

  /**
   * Generate a random discount code
   */
  private generateCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}

