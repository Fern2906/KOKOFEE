import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NbButton, NbCallout, NbChip, NbDisplay, NbStatusDot, NbSurface, NbText } from '@ng-brutalism/ui';
import {
  LucideAngularModule,
  Package, ShoppingBag, ArrowRight, ChevronDown, ChevronUp, RefreshCw,
  Clock, Flame, Truck, CircleCheck, CircleX, AlertTriangle,
} from 'lucide-angular';

import { NavbarComponent } from '../../layouts/public-layout/navbar/navbar';
import { FooterComponent } from '../../layouts/public-layout/footer/footer';
import { OrderStatusBadgeComponent } from '../../shared/components/order-status-badge/order-status-badge.component';
import { OrderService } from '../../core/services/order.service';
import { Order, OrderStatus } from '../../core/models/order.model';

const STATUS_STEPS: OrderStatus[] = ['Pendiente', 'Tostando', 'Enviado', 'Entregado'];

const STATUS_ICON: Record<OrderStatus, typeof Clock> = {
  Pendiente:  Clock,
  Tostando:   Flame,
  Enviado:    Truck,
  Entregado:  CircleCheck,
  Cancelado:  CircleX,
};

@Component({
  selector: 'app-my-orders-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NbButton,
    NbCallout,
    NbChip,
    NbDisplay,
    NbStatusDot,
    NbSurface,
    NbText,
    LucideAngularModule,
    NavbarComponent,
    FooterComponent,
    OrderStatusBadgeComponent,
  ],
  styles: [`
    .orders-mark {
      position: relative;
      display: inline-block;
      padding: 0 0.2em;
      background: var(--nb-mint);
      box-shadow: 4px 4px 0 0 var(--nb-shadow);
      transform: rotate(-1.5deg);
    }
  `],
  template: `
    <div class="min-h-screen flex flex-col bg-(--nb-cream) text-(--nb-foreground)">
      <app-navbar />

      <main class="flex-1 mx-auto w-full max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-36">

        <!-- ENCABEZADO -->
        <header class="mb-10 grid items-end gap-6 border-b-2 border-(--nb-border)/15 pb-8 lg:grid-cols-[1fr_auto]">
          <div class="flex flex-col items-start gap-3">
            <span nbChip tone="mint" radius="md" class="font-bold uppercase">
              <span nbStatusDot state="live"></span>
              Mi cuenta · {{ orderStats().total }} pedidos
            </span>

            <h1 nbDisplay size="lg" class="uppercase">
              Mis <span class="orders-mark">pedidos</span>
            </h1>

            <p nbText size="md" weight="medium" measure="md">
              Consulta el estado de todos tus pedidos realizados en KOKOFEE: desde el
              tueste hasta la entrega en tu puerta. Revisa productos, totales y el
              avance de cada envío.
            </p>
          </div>

          <div class="flex w-full flex-col gap-3 lg:w-auto">
            <div nbSurface tone="yellow" padding="md" radius="lg" shadow="hard" border="strong"
              class="grid w-full grid-cols-3 gap-3 lg:gap-6">
              <div class="flex flex-col items-center px-1 text-center lg:min-w-24">
                <lucide-icon [img]="icons.Package" [size]="18" [strokeWidth]="3" />
                <span class="mt-1 font-display text-2xl font-black leading-none">
                  {{ orderStats().total }}
                </span>
                <span class="mt-1 font-mono text-[9px] font-black uppercase tracking-widest">
                  Pedidos
                </span>
              </div>

              <div
                class="flex flex-col items-center border-x-2 border-(--nb-border)/20 px-1 text-center lg:min-w-24">
                <lucide-icon [img]="icons.Truck" [size]="18" [strokeWidth]="3" />
                <span class="mt-1 font-display text-2xl font-black leading-none">
                  {{ orderStats().inProgress }}
                </span>
                <span class="mt-1 font-mono text-[9px] font-black uppercase tracking-widest">
                  En curso
                </span>
              </div>

              <div class="flex flex-col items-center px-1 text-center lg:min-w-24">
                <lucide-icon [img]="icons.CircleCheck" [size]="18" [strokeWidth]="3" />
                <span class="mt-1 font-display text-2xl font-black leading-none">
                  {{ orderStats().delivered }}
                </span>
                <span class="mt-1 font-mono text-[9px] font-black uppercase tracking-widest">
                  Entregados
                </span>
              </div>
            </div>

            <button type="button" (click)="reload()" [disabled]="isLoading()"
              nbButton tone="black" size="md" class="w-full justify-center">
              <lucide-icon [img]="icons.RefreshCw" [size]="18" [strokeWidth]="3"
                [class.animate-spin]="isLoading()" />
              <span>{{ isLoading() ? 'Actualizando...' : 'Actualizar pedidos' }}</span>
            </button>
          </div>
        </header>

        <!-- Error -->
        @if (errorMsg()) {
          <div nbCallout tone="danger" size="sm" radius="md" class="mb-6 w-full" role="alert">
            <lucide-icon [img]="icons.AlertTriangle" [size]="16" [strokeWidth]="2.5" class="shrink-0" />
            <span class="flex-1 normal-case text-xs font-bold leading-relaxed">{{ errorMsg() }}</span>
          </div>
        }

        <!-- Loading skeleton -->
        @if (isLoading() && orders().length === 0) {
          <div class="space-y-4">
            @for (n of [1,2,3]; track n) {
              <div class="animate-pulse rounded-xl border-2 border-(--nb-border)/10 bg-white p-5 h-28"></div>
            }
          </div>
        }

        <!-- Empty state -->
        @if (!isLoading() && orders().length === 0 && !errorMsg()) {
          <div class="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div class="w-16 h-16 grid place-items-center border-2 border-(--nb-border)/30 bg-(--nb-cream) rounded-xl">
              <lucide-icon [img]="icons.ShoppingBag" [size]="30" [strokeWidth]="2" class="text-(--nb-foreground)/60" />
            </div>
            <p class="font-display font-bold text-(--nb-foreground) text-lg">Aún no tienes pedidos</p>
            <p class="text-sm text-(--nb-foreground)/60 max-w-xs">Cuando realices tu primera compra la verás aquí con todos sus detalles.</p>
            <a routerLink="/productos" nbButton tone="primary" size="sm" class="font-bold text-xs mt-2 shadow-[2px_2px_0px_#1A120B]">
              <lucide-icon [img]="icons.ArrowRight" [size]="14" [strokeWidth]="2.5" />
              Explorar cafés
            </a>
          </div>
        }

        <!-- Order cards -->
        @if (orders().length > 0) {
          <div class="space-y-4">
            @for (order of orders(); track order.id) {
              <div class="rounded-xl border-2 border-(--nb-border)/20 bg-white overflow-hidden shadow-[2px_2px_0px_#1A120B40]">

                <!-- Card header -->
                <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b-2 border-(--nb-border)/10 bg-(--nb-cream)/40">
                  <div class="flex flex-col gap-0.5">
                    <span class="font-mono font-bold text-sm text-(--nb-foreground)">{{ order.orderNumber || ('Pedido #' + order.id.slice(-6).toUpperCase()) }}</span>
                    <span class="font-mono text-[10px] text-(--nb-foreground)/60">{{ formatDate(order.createdAt) }}</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <app-order-status-badge [status]="order.status" />
                    <span class="font-mono font-black text-sm text-(--nb-foreground)">\${{ order.total.toFixed(2) }}</span>
                    <button
                      type="button"
                      (click)="toggleExpand(order.id)"
                      class="w-8 h-8 flex items-center justify-center border-2 border-(--nb-border)/30 rounded-lg hover:bg-(--nb-cream) transition-colors"
                      [attr.aria-expanded]="isExpanded(order.id)"
                      [attr.aria-label]="isExpanded(order.id) ? 'Contraer detalle' : 'Ver detalle'"
                    >
                      @if (isExpanded(order.id)) {
                        <lucide-icon [img]="icons.ChevronUp" [size]="16" [strokeWidth]="2.5" />
                      } @else {
                        <lucide-icon [img]="icons.ChevronDown" [size]="16" [strokeWidth]="2.5" />
                      }
                    </button>
                  </div>
                </div>

                <!-- Progress tracker -->
                @if (order.status !== 'Cancelado') {
                  <div class="px-5 py-4 border-b-2 border-(--nb-border)/10">
                    <div class="flex items-center gap-0">
                      @for (step of statusSteps; track step; let last = $last; let i = $index) {
                        <div class="flex items-center" [class.flex-1]="!last">
                          <!-- Step dot -->
                          <div class="flex flex-col items-center gap-1">
                            <div
                              class="w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors"
                              [class.border-(--nb-border)]="isStepDone(order.status, step)"
                              [class.bg-(--nb-foreground)]="isStepDone(order.status, step)"
                              [class.text-(--nb-cream)]="isStepDone(order.status, step)"
                              [class.border-(--nb-border)/20]="!isStepDone(order.status, step)"
                              [class.bg-white]="!isStepDone(order.status, step)"
                              [class.text-(--nb-foreground)/60]="!isStepDone(order.status, step)"
                            >
                              <lucide-icon [img]="statusIcon(step)" [size]="15" [strokeWidth]="2.5" />
                            </div>
                            <span class="text-[9px] font-mono font-bold whitespace-nowrap"
                              [class.text-(--nb-foreground)]="isStepDone(order.status, step)"
                              [class.text-(--nb-foreground)/60]="!isStepDone(order.status, step)"
                            >{{ step }}</span>
                          </div>
                          <!-- Connector line -->
                          @if (!last) {
                            <div class="flex-1 h-0.5 mx-1 transition-colors"
                              [class.bg-(--nb-foreground)]="isStepDone(order.status, statusSteps[i + 1])"
                              [class.bg-(--nb-foreground)/20]="!isStepDone(order.status, statusSteps[i + 1])"
                            ></div>
                          }
                        </div>
                      }
                    </div>
                  </div>
                } @else {
                  <div class="px-5 py-3 border-b-2 border-(--nb-border)/10 bg-red-50">
                    <p class="text-xs font-bold text-(--nb-danger) flex items-center gap-2">
                      <lucide-icon [img]="statusIcon('Cancelado')" [size]="14" [strokeWidth]="2.5" class="shrink-0" />
                      Este pedido fue cancelado.
                    </p>
                  </div>
                }

                <!-- Expandable detail -->
                @if (isExpanded(order.id)) {
                  <div class="px-5 py-4 space-y-4 animate-in fade-in duration-150">

                    <!-- Items list -->
                    <div>
                      <p class="text-[10px] font-mono uppercase tracking-widest font-bold text-(--nb-foreground)/70 mb-2">Productos</p>
                      <div class="space-y-2">
                        @for (item of order.items; track item.productName) {
                          <div class="flex items-center justify-between gap-3 py-2 border-b border-(--nb-border)/10 last:border-0">
                            <div class="flex items-center gap-3">
                              <div class="w-8 h-8 grid place-items-center border-2 border-(--nb-border)/20 bg-(--nb-cream)/60 rounded-lg shrink-0">
                                <lucide-icon [img]="icons.Package" [size]="14" [strokeWidth]="2" class="text-(--nb-foreground)/60" />
                              </div>
                              <div>
                                <p class="text-xs font-bold text-(--nb-foreground) leading-tight">{{ item.productName }}</p>
                                <p class="text-[10px] font-mono text-(--nb-foreground)/60">{{ item.weight }} · x{{ item.quantity }}</p>
                              </div>
                            </div>
                            <span class="font-mono font-bold text-xs text-(--nb-foreground) whitespace-nowrap">\${{ (item.unitPrice * item.quantity).toFixed(2) }}</span>
                          </div>
                        }
                      </div>
                    </div>

                    <!-- Order summary -->
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div class="bg-(--nb-cream)/40 border border-(--nb-border)/10 rounded-xl p-3">
                        <p class="text-[10px] font-mono text-(--nb-foreground)/60 uppercase tracking-widest mb-1">Total</p>
                        <p class="font-mono font-black text-sm text-(--nb-foreground)">\${{ order.total.toFixed(2) }}</p>
                      </div>
                      <div class="bg-(--nb-cream)/40 border border-(--nb-border)/10 rounded-xl p-3">
                        <p class="text-[10px] font-mono text-(--nb-foreground)/60 uppercase tracking-widest mb-1">Productos</p>
                        <p class="font-mono font-black text-sm text-(--nb-foreground)">{{ order.items.length }}</p>
                      </div>
                      <div class="bg-(--nb-cream)/40 border border-(--nb-border)/10 rounded-xl p-3">
                        <p class="text-[10px] font-mono text-(--nb-foreground)/60 uppercase tracking-widest mb-1">Pago</p>
                        <p class="font-mono font-black text-xs text-(--nb-foreground)">{{ order.paymentStatus || 'Pendiente' }}</p>
                      </div>
                      <div class="bg-(--nb-cream)/40 border border-(--nb-border)/10 rounded-xl p-3">
                        <p class="text-[10px] font-mono text-(--nb-foreground)/60 uppercase tracking-widest mb-1">Estado</p>
                        <p class="font-mono font-black text-xs text-(--nb-foreground)">{{ order.status }}</p>
                      </div>
                    </div>

                  </div>
                }

              </div>
            }
          </div>
        }

      </main>

      <app-footer />
    </div>
  `,
})
export class MyOrdersPage {
  private readonly orderService = inject(OrderService);

  readonly statusSteps = STATUS_STEPS;
  readonly icons = { Package, ShoppingBag, ArrowRight, ChevronDown, ChevronUp, RefreshCw, Truck, CircleCheck, AlertTriangle };

  readonly orders = this.orderService.myOrders;
  readonly isLoading = this.orderService.myOrdersLoading;
  readonly errorMsg = this.orderService.error;

  readonly orderStats = computed(() => {
    const all = this.orders();
    return {
      total: all.length,
      inProgress: all.filter((o) => o.status === 'Pendiente' || o.status === 'Tostando' || o.status === 'Enviado').length,
      delivered: all.filter((o) => o.status === 'Entregado').length,
    };
  });

  private readonly expandedIds = signal<Set<string>>(new Set());

  constructor() {
    this.orderService.loadMyOrders();
  }

  reload(): void {
    this.orderService.loadMyOrders();
  }

  toggleExpand(id: string): void {
    this.expandedIds.update((set) => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  isExpanded(id: string): boolean {
    return this.expandedIds().has(id);
  }

  isStepDone(currentStatus: OrderStatus, step: OrderStatus): boolean {
    if (currentStatus === 'Cancelado') return false;
    return STATUS_STEPS.indexOf(currentStatus) >= STATUS_STEPS.indexOf(step);
  }

  statusIcon(step: OrderStatus): typeof Clock {
    return STATUS_ICON[step];
  }

  formatDate(iso: string): string {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('es-CO', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return iso;
    }
  }
}
