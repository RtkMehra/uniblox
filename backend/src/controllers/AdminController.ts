/**
 * Controller for admin endpoints
 */
import { Request, Response } from 'express';
import { AdminService } from '../services/AdminService';

export class AdminController {
  constructor(private adminService: AdminService) {}

  /**
   * POST /api/admin/discount/generate
   * Generate discount code if nth order condition is satisfied
   */
  generateDiscountCode = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = this.adminService.generateDiscountCode();
      res.status(result.success ? 201 : 200).json(result);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * GET /api/admin/statistics
   * Get store statistics
   */
  getStatistics = async (req: Request, res: Response): Promise<void> => {
    try {
      const statistics = this.adminService.getStatistics();
      res.status(200).json(statistics);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
