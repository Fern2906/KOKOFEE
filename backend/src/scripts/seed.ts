import { connectDatabase, disconnectDatabase } from '../config/database';
import { ProductModel } from '../modules/products/product.model';
import { RecipeModel } from '../modules/recipes/recipe.model';
import { UserModel } from '../modules/auth/user.model';
import { productsSeed } from '../data/products.seed';
import { recipesSeed } from '../data/recipes.seed';

async function seed(): Promise<void> {
  await connectDatabase();

  await Promise.all([
    ProductModel.deleteMany({}),
    RecipeModel.deleteMany({}),
    UserModel.deleteMany({}),
  ]);

  await ProductModel.insertMany(productsSeed);
  await RecipeModel.insertMany(recipesSeed);

  // Usuarios demo — las contraseñas se hashean automáticamente por el pre-save hook
  await UserModel.create([
    { email: 'admin@kokofee.com', password: 'admin1234', role: 'admin' },
    { email: 'cliente@kokofee.com', password: 'cliente1234', role: 'user' },
  ]);

  console.log('[seed] Productos, recetas y usuarios creados');
  await disconnectDatabase();
}

seed().catch((error) => {
  console.error('[seed] Error:', error);
  process.exit(1);
});
