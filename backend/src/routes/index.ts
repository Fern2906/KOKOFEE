import { Router } from 'express';
import healthRoutes from './health.routes';
import productRoutes from '../modules/products/product.routes';
import recipeRoutes from '../modules/recipes/recipe.routes';
import authRoutes from '../modules/auth/auth.routes';
import orderRoutes from '../modules/orders/order.routes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/recipes', recipeRoutes);
router.use('/orders', orderRoutes);

export default router;
