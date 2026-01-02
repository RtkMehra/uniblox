/**
 * Controller for order-related endpoints
 */
import { Request, Response } from 'express';
import { OrderService } from '../services/OrderService';

export class OrderController {
  constructor(private orderService: OrderService) { }

  /**
   * POST /api/checkout
   * Process checkout and create an order
   */
  checkout = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, discountCode } = req.body;

      if (!userId) {
        res.status(400).json({ error: 'userId is required' });
        return;
      }

      const order = this.orderService.checkout(userId, discountCode);

      if (!order) {
        res.status(400).json({
          error: 'Checkout failed. Cart is empty or discount code is invalid.',
        });
        return;
      }

      res.status(201).json(order);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * GET /api/checkout/orders?userId=user1
   * Get order history for a user
   */
  getUserOrders = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.query.userId as string;

      if (!userId) {
        res.status(400).json({ error: 'userId query parameter is required' });
        return;
      }

      const orders = this.orderService.getUserOrders(userId);
      res.status(200).json(orders);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}

