import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.HomePage),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.LoginPage),
  },
  {
    path: 'registro',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.RegisterPage),
  },
  {
    path: 'productos',
    loadComponent: () => import('./features/products/products-page').then((m) => m.ProductsPageComponent),
  },
  {
    path: 'recetas',
    loadComponent: () => import('./features/recipes/recipes-page').then((m) => m.RecipesPageComponent),
  },
  // Requiere sesión activa
  {
    path: 'carrito',
    canActivate: [authGuard],
    loadComponent: () => import('./features/cart/cart-page').then((m) => m.CartPageComponent),
  },
  {
    path: 'mis-pedidos',
    canActivate: [authGuard],
    loadComponent: () => import('./features/my-orders/my-orders-page').then((m) => m.MyOrdersPage),
  },
  {
    path: 'acceso-denegado',
    canActivate: [authGuard],
    loadComponent: () => import('./features/permission-denied/permission-denied-page').then((m) => m.PermissionDeniedPage),
  },
  // Requiere rol admin
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./layouts/admin-layout/admin-layout').then((m) => m.AdminLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/admin/dashboard/dashboard').then((m) => m.AdminDashboardPage),
      },
      {
        path: 'inventario',
        loadComponent: () => import('./features/admin/inventory/inventory-page').then((m) => m.InventoryPageComponent),
      },
      {
        path: 'pedidos',
        loadComponent: () => import('./features/admin/orders/orders-page').then((m) => m.AdminOrdersPage),
      },
      {
        path: 'recetas',
        loadComponent: () => import('./features/admin/recipes/recipes-page').then((m) => m.RecipesAdminPage),
      },
    ],
  },
  {
    path: 'register',
    redirectTo: 'registro',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
