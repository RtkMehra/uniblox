/**
 * Controller for cart-related endpoints
 */
import { Request, Response } from 'express';
import { CartService } from '../services/CartService';
import { CartItem } from '../types';

export class CartController {
  constructor(private cartService: CartService) { }

  /**
   * POST /api/cart/items
   * Add items to cart
   */
  addItems = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, items } = req.body;

      if (!userId) {
        res.status(400).json({ error: 'userId is required' });
        return;
      }

      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: 'items array is required and cannot be empty' });
        return;
      }

      // Validate items structure
      for (const item of items) {
        if (!item.productId || !item.name || item.price === undefined || !item.quantity) {
          res.status(400).json({
            error: 'Each item must have productId, name, price, and quantity',
          });
          return;
        }

        if (item.price < 0 || item.quantity < 1) {
          res.status(400).json({
            error: 'Price must be >= 0 and quantity must be >= 1',
          });
          return;
        }
      }

      const cart = this.cartService.addItemsToCart(userId, items as CartItem[]);
      res.status(200).json(cart);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * PUT /api/cart/items
   * Update item quantity
   */
  updateItem = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, productId, quantity } = req.body;

      if (!userId || !productId || quantity === undefined) {
        res.status(400).json({ error: 'userId, productId, and quantity are required' });
        return;
      }

      const cart = this.cartService.updateItemQuantity(userId, productId, quantity);

      if (!cart) {
        res.status(404).json({ error: 'Cart or item not found' });
        return;
      }

      res.status(200).json(cart);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * GET /api/cart
   * Get user's cart
   */
  getCart = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.query.userId as string;

      if (!userId) {
        res.status(400).json({ error: 'userId query parameter is required' });
        return;
      }

      const cart = this.cartService.getCart(userId);

      if (!cart) {
        res.status(404).json({ error: 'Cart not found' });
        return;
      }

      res.status(200).json(cart);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * POST /api/cart/discount
   * Apply discount code to cart
   */
  applyDiscount = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, discountCode } = req.body;

      if (!userId || !discountCode) {
        res.status(400).json({ error: 'userId and discountCode are required' });
        return;
      }

      try {
        const cart = this.cartService.applyDiscountCode(userId, discountCode);
        res.status(200).json(cart);
      } catch (error: any) {
        // Handle validation errors from service
        if (error.message.includes('already applied')) {
          res.status(400).json({ error: error.message });
        } else if (error.message.includes('not found')) {
          res.status(404).json({ error: error.message });
        } else {
          res.status(400).json({ error: error.message });
        }
      }
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * DELETE /api/cart/discount
   * Remove discount code from cart
   */
  removeDiscount = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.query.userId as string;

      if (!userId) {
        res.status(400).json({ error: 'userId query parameter is required' });
        return;
      }

      const cart = this.cartService.removeDiscountCode(userId);

      if (!cart) {
        res.status(404).json({ error: 'Cart not found' });
        return;
      }

      res.status(200).json(cart);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}

