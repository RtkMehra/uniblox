/**
 * Routes for order operations
 */
import { Router } from 'express';
import { OrderController } from '../controllers/OrderController';

export function createOrderRoutes(orderController: OrderController): Router {
  const router = Router();

  router.post('/', orderController.checkout);
  router.get('/orders', orderController.getUserOrders);

  return router;
}

