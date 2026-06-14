import { Router } from 'express';
import { requireAuth, requireKlient } from '../middleware/auth.js';
import * as client from '../controllers/clientController.js';

const router = Router();

router.use(requireAuth, requireKlient);

router.get('/products', client.listProducts);
router.get('/products/:id', client.showProduct);
router.post('/products/:id/review', client.addReview);

router.post('/cart/add/:id', client.addToCart);
router.post('/cart/remove/:id', client.removeFromCart);
router.get('/cart', client.showCart);
router.post('/cart/checkout', client.placeOrder);

router.get('/orders', client.listOrders);

export default router;
