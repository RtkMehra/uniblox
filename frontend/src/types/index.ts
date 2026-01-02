export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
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

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  discountCode?: string;
  createdAt: string;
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

export interface DiscountCode {
  code: string;
  percentage: number;
  createdAt: string;
  usedBy: string[]; // Array of user IDs who have used this code
}

