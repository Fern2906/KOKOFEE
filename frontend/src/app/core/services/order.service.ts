import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal, computed } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CartItem } from './cart.service';
import { Order } from '../models/order.model';
import { AuthService } from './auth.service';

export interface PlacedOrder {
  id: string;
  items: { productId: string; productName: string; quantity: number; unitPrice: number; weight: string }[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = `${environment.apiUrl}/orders`;

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly orders = signal<Order[]>([]);
  readonly myOrders = signal<Order[]>([]);
  readonly myOrdersLoading = signal(false);
  readonly pendingOrdersCount = computed(() =>
    this.orders().filter((o) => o.status === 'Pendiente').length
  );
  readonly totalRevenue = computed(() =>
    this.orders().reduce((sum, o) => sum + o.total, 0)
  );
  readonly recentOrders = computed(() =>
    [...this.orders()]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
  );

  async loadOrders(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await firstValueFrom(this.http.get<Order[]>(this.apiUrl));
      this.orders.set(data);
    } catch (err: any) {
      const msg = err?.error?.message ?? 'No se pudieron cargar los pedidos.';
      this.error.set(msg);
    } finally {
      this.loading.set(false);
    }
  }

  async loadMyOrders(): Promise<void> {
    this.myOrdersLoading.set(true);
    this.error.set(null);
    try {
      const data = await firstValueFrom(this.http.get<Order[]>(`${this.apiUrl}/mine`));
      this.myOrders.set(data);
    } catch (err: any) {
      const msg = err?.error?.message ?? 'No se pudieron cargar tus pedidos.';
      this.error.set(msg);
    } finally {
      this.myOrdersLoading.set(false);
    }
  }

  async placeOrder(
    items: CartItem[],
    subtotal: number,
    shippingCost: number,
    total: number
  ): Promise<PlacedOrder> {
    this.loading.set(true);
    this.error.set(null);

    const user = this.auth.currentUser();

    const payload = {
      items: items.map((i) => ({
        productId: i.product.id,
        productName: i.product.name,
        variety: i.product.variety ?? '',
        quantity: i.quantity,
        unitPrice: i.product.price,
        weight: i.product.weight,
      })),
      subtotal,
      shippingCost,
      total,
      customerName: user?.name ?? '',
      customerEmail: user?.email ?? '',
      shippingAddress: '',
    };

    try {
      const order = await firstValueFrom(
        this.http.post<PlacedOrder>(this.apiUrl, payload)
      );
      return order;
    } catch (err: any) {
      const msg = err?.error?.message ?? 'No se pudo procesar el pedido.';
      this.error.set(msg);
      throw new Error(msg);
    } finally {
      this.loading.set(false);
    }
  }

  async updateOrderStatus(id: string, status: string): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const updated = await firstValueFrom(
        this.http.patch<Order>(`${this.apiUrl}/${id}/status`, { status })
      );
      // Patch the in-memory signal so stats and table reflect the change immediately
      this.orders.update((list) =>
        list.map((o) => (o.id === id ? { ...o, ...updated } : o))
      );
    } catch (err: any) {
      const msg = err?.error?.message ?? 'No se pudo actualizar el estado del pedido.';
      this.error.set(msg);
      throw new Error(msg);
    } finally {
      this.loading.set(false);
    }
  }
}
