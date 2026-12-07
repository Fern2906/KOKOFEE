import { Router } from 'express';
import { requireAuth, requireAdmin } from '../../middleware/auth';
import { asyncHandler } from '../../utils/async-handler';
import {
  createOrder,
  listOrders,
  getUserOrders,
  updateOrderStatus,
} from './order.controller';

const router = Router();

// Usuario autenticado: crear pedido y ver sus propios pedidos
router.post('/', requireAuth, asyncHandler(createOrder));
router.get('/mine', requireAuth, asyncHandler(getUserOrders));

// Solo admin: ver todos los pedidos y cambiar estado
router.get('/', requireAdmin, asyncHandler(listOrders));
router.patch('/:id/status', requireAdmin, asyncHandler(updateOrderStatus));

export default router;
