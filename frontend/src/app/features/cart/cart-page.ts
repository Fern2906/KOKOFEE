import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  NbButton, NbCallout, NbChip, NbDisplay, NbProgress, NbStatusDot,
  NbSticker, NbStickerFace, NbSurface, NbText,
} from '@ng-brutalism/ui';
import {
  LucideAngularModule,
  ArrowLeft, ArrowRight, CreditCard, Leaf, Receipt,
  ShieldCheck, ShoppingBag, Sparkles, Trash2, Truck, CircleCheck, AlertTriangle,
} from 'lucide-angular';

import { NavbarComponent } from '../../layouts/public-layout/navbar/navbar';
import { FooterComponent } from '../../layouts/public-layout/footer/footer';
import { CartItemComponent } from '../../shared/components/cart-item/cart-item';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [
    RouterLink,
    NbButton, NbCallout, NbChip, NbDisplay, NbProgress, NbStatusDot,
    NbSticker, NbStickerFace, NbSurface, NbText,
    LucideAngularModule,
    NavbarComponent, FooterComponent,
    CartItemComponent, EmptyStateComponent, ConfirmDialogComponent,
  ],
  templateUrl: './cart-page.html',
  styleUrl: './cart-page.css',
})
export class CartPageComponent {
  readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);

  readonly confirmClearOpen = signal(false);
  readonly orderSuccess = signal(false);
  readonly orderError = signal<string | null>(null);

  readonly icons = {
    ArrowLeft, ArrowRight, CreditCard, Leaf, Receipt,
    ShieldCheck, ShoppingBag, Sparkles, Trash2, Truck, CircleCheck, AlertTriangle,
  };

  readonly isCheckingOut = this.orderService.loading;

  readonly freeShippingMessage = computed(() => {
    const remaining = this.cartService.freeShippingRemaining();
    return remaining <= 0
      ? '¡Envío gratis desbloqueado!'
      : `Te faltan $${remaining.toFixed(2)} para el envío gratis`;
  });

  updateQuantity(productId: string, quantity: number): void {
    this.cartService.updateQuantity(productId, quantity);
  }

  removeItem(productId: string): void {
    this.cartService.removeItem(productId);
  }

  requestClearCart(): void {
    this.confirmClearOpen.set(true);
  }

  confirmClearCart(): void {
    this.cartService.clear();
    this.confirmClearOpen.set(false);
  }

  cancelClearCart(): void {
    this.confirmClearOpen.set(false);
  }

  async onCheckout(): Promise<void> {
    this.orderError.set(null);
    try {
      await this.orderService.placeOrder(
        this.cartService.items(),
        this.cartService.subtotal(),
        this.cartService.shippingCost(),
        this.cartService.total()
      );
      this.cartService.clear();
      this.orderSuccess.set(true);
    } catch (err: any) {
      this.orderError.set(err?.message ?? 'No se pudo procesar el pedido. Intenta de nuevo.');
    }
  }
}
