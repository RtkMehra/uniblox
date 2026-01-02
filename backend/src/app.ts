/**
 * Main application entry point
 */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Store } from './services/Store';
import { CartService } from './services/CartService';
import { OrderService } from './services/OrderService';
import { DiscountService } from './services/DiscountService';
import { AdminService } from './services/AdminService';
import { CartController } from './controllers/CartController';
import { OrderController } from './controllers/OrderController';
import { AdminController } from './controllers/AdminController';
import { createCartRoutes } from './routes/cartRoutes';
import { createOrderRoutes } from './routes/orderRoutes';
import { createAdminRoutes } from './routes/adminRoutes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const NTH_ORDER = parseInt(process.env.NTH_ORDER || '3', 10);

// Middleware
app.use(cors());
app.use(express.json());

// Initialize services
const store = new Store(NTH_ORDER);
const cartService = new CartService(store);
const orderService = new OrderService(store);
const discountService = new DiscountService(store);
const adminService = new AdminService(store, discountService);

// Initialize controllers
const cartController = new CartController(cartService);
const orderController = new OrderController(orderService);
const adminController = new AdminController(adminService);

// Routes
app.use('/api/cart', createCartRoutes(cartController));
app.use('/api/checkout', createOrderRoutes(orderController));
app.use('/api/admin', createAdminRoutes(adminController));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'E-commerce API is running' });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Nth order for discount: ${NTH_ORDER}`);
});

export default app;

