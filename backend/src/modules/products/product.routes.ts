import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth';
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct,
} from './product.controller';

const router = Router();

// Lectura: pública
router.get('/', listProducts);
router.get('/:id', getProduct);

// Escritura: solo admin
router.post('/', requireAdmin, createProduct);
router.patch('/:id', requireAdmin, updateProduct);
router.delete('/:id', requireAdmin, deleteProduct);

export default router;
