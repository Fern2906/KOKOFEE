import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../models/product.model';
import { CartItem } from '../models/cart-item.model';
import { AuthService } from './auth.service';

export type { CartItem } from '../models/cart-item.model';

export const FREE_SHIPPING_THRESHOLD = 45;
export const STANDARD_SHIPPING_COST = 4.9;

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly itemsSignal = signal<CartItem[]>([]);

  readonly items = this.itemsSignal.asReadonly();

  readonly itemCount = computed(() =>
    this.itemsSignal().reduce((acc, item) => acc + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.itemsSignal().reduce((acc, item) => acc + item.product.price * item.quantity, 0)
  );

  readonly isEmpty = computed(() => this.itemsSignal().length === 0);

  readonly shippingThreshold = FREE_SHIPPING_THRESHOLD;

  readonly shippingCost = computed(() => {
    const sub = this.subtotal();
    return sub === 0 || sub >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  });

  readonly total = computed(() => this.subtotal() + this.shippingCost());

  readonly freeShippingRemaining = computed(() =>
    Math.max(0, FREE_SHIPPING_THRESHOLD - this.subtotal())
  );

  readonly freeShippingProgress = computed(() =>
    Math.min(100, (this.subtotal() / FREE_SHIPPING_THRESHOLD) * 100)
  );

  /**
   * Agrega un producto al carrito.
   * Si el usuario no está autenticado redirige al login y devuelve false.
   */
  addItem(product: Product, quantity = 1): boolean {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login'], { queryParams: { redirect: '/carrito' } });
      return false;
    }

    const maxQty = Math.max(0, product.stock);
    if (maxQty === 0) return false;

    this.itemsSignal.update((current) => {
      const existing = current.find((i) => i.product.id === product.id);
      if (existing) {
        return current.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(maxQty, i.quantity + quantity) }
            : i
        );
      }
      return [...current, { product, quantity: Math.min(maxQty, quantity) }];
    });

    return true;
  }

  removeItem(productId: string): void {
    this.itemsSignal.update((current) => current.filter((i) => i.product.id !== productId));
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    this.itemsSignal.update((current) =>
      current.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(quantity, Math.max(0, i.product.stock)) }
          : i
      )
    );
  }

  increment(productId: string): void {
    const item = this.itemsSignal().find((i) => i.product.id === productId);
    if (item) this.updateQuantity(productId, item.quantity + 1);
  }

  decrement(productId: string): void {
    const item = this.itemsSignal().find((i) => i.product.id === productId);
    if (item) this.updateQuantity(productId, item.quantity - 1);
  }

  clear(): void {
    this.itemsSignal.set([]);
  }
}
