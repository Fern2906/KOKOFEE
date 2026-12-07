import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product } from '../models/product.model';

/**
 * Catálogo respaldado por la API Express/MongoDB.
 * Mantiene una copia reactiva en memoria para que las páginas puedan
 * filtrar y ordenar sin volver a consultar el servidor.
 */
@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/products`;
  private readonly productsSignal = signal<Product[]>([]);

  readonly products = this.productsSignal.asReadonly();
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly featuredProducts = computed(() =>
    this.productsSignal().filter((product) => product.isFeatured)
  );

  constructor() {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set(null);

    this.http.get<Product[]>(this.apiUrl).subscribe({
      next: (products) => {
        this.productsSignal.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el catálogo. Verifica que la API esté en línea.');
        this.loading.set(false);
      },
    });
  }

  getProductById(id: string): Product | undefined {
    return this.productsSignal().find((product) => product.id === id);
  }

  addProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const tempId = `temp-${Date.now()}`;
    const optimistic: Product = { ...product, id: tempId };

    this.productsSignal.update((list) => [...list, optimistic]);

    return firstValueFrom(this.http.post<Product>(this.apiUrl, product)).then(
      (created) => {
        this.productsSignal.update((list) =>
          list.map((item) => (item.id === tempId ? created : item))
        );
        return created;
      },
      (err) => {
        this.productsSignal.update((list) => list.filter((item) => item.id !== tempId));
        const zodErrors = err?.error?.errors?.map((e: any) => e.message).join('; ');
        const msg = zodErrors ?? err?.error?.message ?? 'No se pudo agregar el producto.';
        this.error.set(msg);
        throw new Error(msg);
      }
    );
  }

  updateProduct(id: string, changes: Partial<Omit<Product, 'id'>>): Promise<Product> {
    const previous = this.getProductById(id);
    if (!previous) return Promise.reject(new Error('Producto no encontrado'));

    this.productsSignal.update((list) =>
      list.map((item) => (item.id === id ? { ...item, ...changes } : item))
    );

    return firstValueFrom(this.http.patch<Product>(`${this.apiUrl}/${id}`, changes)).then(
      (updated) => {
        this.productsSignal.update((list) =>
          list.map((item) => (item.id === id ? updated : item))
        );
        return updated;
      },
      (err) => {
        this.productsSignal.update((list) =>
          list.map((item) => (item.id === id ? previous : item))
        );
        const zodErrors = err?.error?.errors?.map((e: any) => e.message).join('; ');
        const msg = zodErrors ?? err?.error?.message ?? 'No se pudo actualizar el producto.';
        this.error.set(msg);
        throw new Error(msg);
      }
    );
  }

  deleteProduct(id: string): void {
    const snapshot = this.productsSignal();
    this.productsSignal.update((list) => list.filter((item) => item.id !== id));

    this.http.delete<void>(`${this.apiUrl}/${id}`).subscribe({
      error: () => {
        this.productsSignal.set(snapshot);
        this.error.set('No se pudo eliminar el producto.');
      },
    });
  }
}
