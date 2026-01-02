/**
 * Type definitions for the e-commerce store
 */

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  discountCode?: string;
  subtotal: number;
  discount: number;
  total: number;
}

export interface DiscountCode {
  code: string;
  percentage: number;
  createdAt: Date;
  usedBy: string[]; // Array of user IDs who have used this code
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  discountCode?: string;
  createdAt: Date;
}

export interface UserPurchase {
  userId: string;
  orders: Order[];
  totalItemsPurchased: number;
  totalPurchaseAmount: number;
  totalDiscountAmount: number;
}

export interface Statistics {
  totalItemsPurchased: number;
  totalPurchaseAmount: number;
  discountCodes: DiscountCode[];
  totalDiscountAmount: number;
  userPurchases: UserPurchase[];
  orderCounter?: number;
  nthOrder?: number;
  availableCouponsToGenerate?: number;
}

