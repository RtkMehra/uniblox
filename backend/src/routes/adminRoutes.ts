/**
 * Routes for admin operations
 */
import { Router } from 'express';
import { AdminController } from '../controllers/AdminController';

export function createAdminRoutes(adminController: AdminController): Router {
  const router = Router();

  router.post('/discount/generate', adminController.generateDiscountCode);
  router.get('/statistics', adminController.getStatistics);

  return router;
}

