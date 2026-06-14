import { Router } from 'express';
import { requireAuth, requireSprzedawca } from '../middleware/auth.js';
import * as seller from '../controllers/sellerController.js';

const router = Router();

router.use(requireAuth, requireSprzedawca);

router.get('/dashboard', seller.showDashboard);

router.get('/products', seller.listProducts);
router.get('/products/add', seller.showAddProduct);
router.post('/products/add', seller.addProduct);
router.get('/products/:id/edit', seller.showEditProduct);
router.post('/products/:id/edit', seller.editProduct);
router.post('/products/:id/delete', seller.deleteProduct);

router.get('/orders', seller.listOrders);
router.get('/reviews', seller.listReviews);

export default router;
