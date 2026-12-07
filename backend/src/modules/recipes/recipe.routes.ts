import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth';
import {
  createRecipe,
  deleteRecipe,
  getRecipe,
  listRecipes,
  updateRecipe,
} from './recipe.controller';

const router = Router();

// Lectura: pública
router.get('/', listRecipes);
router.get('/:id', getRecipe);

// Escritura: solo admin
router.post('/', requireAdmin, createRecipe);
router.patch('/:id', requireAdmin, updateRecipe);
router.delete('/:id', requireAdmin, deleteRecipe);

export default router;
