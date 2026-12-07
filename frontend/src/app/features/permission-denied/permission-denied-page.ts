import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NbButton, NbChip, NbDisplay, NbSurface, NbText } from '@ng-brutalism/ui';
import {
  LucideAngularModule,
  ShieldAlert,
  House,
  Receipt,
  LayoutDashboard,
} from 'lucide-angular';

import { NavbarComponent } from '../../layouts/public-layout/navbar/navbar';
import { FooterComponent } from '../../layouts/public-layout/footer/footer';
import { AuthService } from '../../core/services/auth.service';

/**
 * Página de error 403 para usuarios autenticados que intentan entrar
 * a una sección reservada al rol de administrador.
 */
@Component({
  selector: 'app-permission-denied-page',
  standalone: true,
  imports: [
    RouterLink,
    NbButton,
    NbChip,
    NbDisplay,
    NbSurface,
    NbText,
    LucideAngularModule,
    NavbarComponent,
    FooterComponent,
  ],
  styles: [`
    .denied-icon {
      display: grid;
      width: 5rem;
      height: 5rem;
      place-items: center;
      border: 4px solid var(--nb-border);
      background: var(--nb-hot);
      box-shadow: 6px 6px 0 0 var(--nb-shadow);
      transform: rotate(-3deg);
    }
    .denied-mark {
      position: relative;
      display: inline-block;
      padding: 0 0.2em;
      background: var(--nb-lavender);
      box-shadow: 4px 4px 0 0 var(--nb-shadow);
      transform: rotate(-1.5deg);
    }
  `],
  template: `
    <div class="min-h-screen flex flex-col bg-(--nb-cream) text-(--nb-foreground)">
      <app-navbar />

      <main class="flex-1 mx-auto flex w-full max-w-5xl flex-col justify-center px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-36">
        <section
          nbSurface
          tone="yellow"
          padding="xl"
          radius="xl"
          shadow="hard"
          border="strong"
          class="mx-auto w-full max-w-2xl text-center"
        >
          <div class="flex flex-col items-center gap-5">
            <span class="denied-icon">
              <lucide-icon [img]="icons.ShieldAlert" [size]="36" [strokeWidth]="3" />
            </span>

            <span nbChip tone="danger" radius="md" class="font-bold uppercase">
              Error 403 · Acceso restringido
            </span>

            <h1 nbDisplay size="lg" class="uppercase">
              Permiso <span class="denied-mark">denegado</span>
            </h1>            <p nbText>
              Lo sentimos, pero no tienes permisos suficientes para acceder a esta sección.
            </p>

            <div class="mt-2 flex w-full flex-col justify-center gap-3 sm:flex-row">
              <a routerLink="/" nbButton tone="black" size="md" class="justify-center">
                <lucide-icon [img]="icons.House" [size]="18" [strokeWidth]="3" />
                <span>Volver al inicio</span>
              </a>

              @if (isAdmin()) {
                <a routerLink="/admin" nbButton tone="mint" size="md" class="justify-center">
                  <lucide-icon [img]="icons.LayoutDashboard" [size]="18" [strokeWidth]="3" />
                  <span>Ir al dashboard</span>
                </a>
              } @else {
                <a routerLink="/mis-pedidos" nbButton tone="mint" size="md" class="justify-center">
                  <lucide-icon [img]="icons.Receipt" [size]="18" [strokeWidth]="3" />
                  <span>Ver mis pedidos</span>
                </a>
              }
            </div>
          </div>
        </section>
      </main>

      <app-footer />
    </div>
  `,
})
export class PermissionDeniedPage {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly isAdmin = computed(() => this.auth.isAdmin());
  readonly redirect = computed(() => this.route.snapshot.queryParamMap.get('redirect') ?? '');

  readonly icons = { ShieldAlert, House, Receipt, LayoutDashboard };
}
