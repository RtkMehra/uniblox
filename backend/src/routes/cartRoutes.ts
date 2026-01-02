/**
 * Routes for cart operations
 */
import { Router } from 'express';
import { CartController } from '../controllers/CartController';

export function createCartRoutes(cartController: CartController): Router {
  const router = Router();

  router.post('/items', cartController.addItems);
  router.get('/', cartController.getCart);
  router.put('/items', cartController.updateItem);
  router.post('/discount', cartController.applyDiscount);
  router.delete('/discount', cartController.removeDiscount);

  return router;
}

