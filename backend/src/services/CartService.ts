/**
 * Service for managing shopping cart operations
 */
import { Cart, CartItem } from '../types';
import { Store } from './Store';

export class CartService {
  constructor(private store: Store) { }

  /**
   * Add items to cart or update existing items
   */
  addItemsToCart(userId: string, items: CartItem[]): Cart {
    const existingCart = this.store.getCart(userId);

    if (existingCart) {
      // Merge items with existing cart
      const itemMap = new Map<string, CartItem>();

      // Add existing items
      existingCart.items.forEach((item) => {
        itemMap.set(item.productId, { ...item });
      });

      // Add or update new items
      items.forEach((newItem) => {
        const existingItem = itemMap.get(newItem.productId);
        if (existingItem) {
          existingItem.quantity += newItem.quantity;
        } else {
          itemMap.set(newItem.productId, { ...newItem });
        }
      });

      existingCart.items = Array.from(itemMap.values());
    } else {
      // Create new cart
      const newCart: Cart = {
        id: this.generateCartId(),
        userId,
        items: items.map((item) => ({ ...item })),
        subtotal: 0,
        discount: 0,
        total: 0,
      };
      this.store.createOrUpdateCart(newCart);
      return this.calculateCartTotals(newCart);
    }

    return this.calculateCartTotals(existingCart!);
  }

  /**
   * Get cart for a user
   */
  getCart(userId: string): Cart | null {
    const cart = this.store.getCart(userId);
    if (!cart) {
      return null;
    }
    return this.calculateCartTotals(cart);
  }

  /**
   * Apply discount code to cart
   * Returns Cart on success, null on failure
   * Throws error if cart already has a discount code applied
   */
  applyDiscountCode(userId: string, discountCode: string): Cart {
    const cart = this.store.getCart(userId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    // Validate: Only one coupon can be used at a time
    if (cart.discountCode) {
      throw new Error(
        `A discount code (${cart.discountCode}) is already applied to this cart. Please remove it before applying a new one.`
      );
    }

    const code = this.store.getDiscountCode(discountCode);
    if (!code) {
      throw new Error('Invalid discount code');
    }

    // Check if user has already used this discount code
    if (this.store.hasUserUsedDiscountCode(discountCode, userId)) {
      throw new Error('You have already used this discount code');
    }

    cart.discountCode = discountCode;
    return this.calculateCartTotals(cart);
  }

  /**
   * Remove discount code from cart
   */
  removeDiscountCode(userId: string): Cart | null {
    const cart = this.store.getCart(userId);
    if (!cart) {
      return null;
    }

    cart.discountCode = undefined;
    return this.calculateCartTotals(cart);
  }

  /**
   * Calculate cart totals (subtotal, discount, total)
   */
  private calculateCartTotals(cart: Cart): Cart {
    cart.subtotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    if (cart.discountCode) {
      const discountCode = this.store.getDiscountCode(cart.discountCode);
      if (discountCode && !this.store.hasUserUsedDiscountCode(cart.discountCode, cart.userId)) {
        cart.discount = (cart.subtotal * discountCode.percentage) / 100;
      } else {
        cart.discount = 0;
        cart.discountCode = undefined;
      }
    } else {
      cart.discount = 0;
    }

    cart.total = cart.subtotal - cart.discount;

    // Update cart in store
    this.store.createOrUpdateCart(cart);

    return cart;
  }

  /**
   * Update item quantity in cart
   */
  updateItemQuantity(userId: string, productId: string, quantity: number): Cart | null {
    const cart = this.store.getCart(userId);
    if (!cart) {
      return null;
    }

    const item = cart.items.find((i) => i.productId === productId);
    if (item) {
      if (quantity <= 0) {
        // Remove item if quantity is 0 or less
        cart.items = cart.items.filter((i) => i.productId !== productId);
      } else {
        item.quantity = quantity;
      }
      // Update cart in store and recalculate totals
      this.store.createOrUpdateCart(cart);
      return this.calculateCartTotals(cart);
    }

    return this.calculateCartTotals(cart);
  }

  /**
   * Generate unique cart ID
   */
  private generateCartId(): string {
    return `cart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

