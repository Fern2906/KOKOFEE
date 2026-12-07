import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

interface AuthResponse {
  token: string;
  user: { id: string; email: string; role: 'admin' | 'user' };
}

const TOKEN_KEY = 'koko_token';
const USER_KEY = 'koko_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private readonly currentUserSignal = signal<User | null>(this.loadUserFromToken());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);
  // El backend usa 'admin', el modelo frontend tenía 'admin' | 'customer'
  readonly isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  async login(email: string, _password: string): Promise<{ success: boolean; error?: string; user?: User }>;
  async login(email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> {
    try {
      const res = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password })
      );
      this.storeSession(res);
      return { success: true, user: this.currentUserSignal()! };
    } catch (err: any) {
      const msg = err?.error?.message ?? 'Correo o contraseña incorrectos.';
      return { success: false, error: msg };
    }
  }

  async register(email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> {
    try {
      const res = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.apiUrl}/register`, { email, password })
      );
      this.storeSession(res);
      return { success: true, user: this.currentUserSignal()! };
    } catch (err: any) {
      const msg = err?.error?.message ?? 'No se pudo crear la cuenta.';
      return { success: false, error: msg };
    }
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUserSignal.set(null);
  }

  private storeSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    const user: User = {
      id: res.user.id,
      name: res.user.email.split('@')[0],
      email: res.user.email,
      // El backend devuelve 'admin' | 'user'; mapeamos 'user' → 'customer' para compatibilidad UI
      role: res.user.role === 'admin' ? 'admin' : 'customer',
    };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUserSignal.set(user);
  }

  private loadUserFromToken(): User | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    try {
      // Decodificar el payload del JWT (sin verificar firma — eso lo hace el backend)
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        return null;
      }
      // Intentar recuperar el perfil completo (con email) guardado al hacer login
      const stored = localStorage.getItem(USER_KEY);
      if (stored) {
        try { return JSON.parse(stored) as User; } catch { /* fall through */ }
      }
      return {
        id: payload.userId,
        name: payload.userId,
        email: '',
        role: payload.role === 'admin' ? 'admin' : 'customer',
      };
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      return null;
    }
  }
}
