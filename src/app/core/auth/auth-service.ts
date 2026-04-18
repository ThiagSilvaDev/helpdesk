import { computed, inject, Injectable, signal } from '@angular/core';
import { Api } from '@app/api/api';
import { login } from '../../api/functions';
import type { AuthResponse, LoginRequest } from '../../api/models';
import { StrictHttpResponse } from '@app/api/strict-http-response';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly api = inject(Api);
  private readonly tokenStorageKey = 'auth.token';
  private readonly _token = signal<string | null>(this.readStoredToken());

  readonly token = this._token.asReadonly();
  readonly isAuthenticated = computed(() => this.token() !== null);

  async login(payload: LoginRequest): Promise<AuthResponse> {
    try {
      const response: StrictHttpResponse<AuthResponse> = await this.api.invoke$Response(login, {
        body: payload,
      });
      const auth = response.body ?? {};

      if (auth.token?.trim()) {
        this.persistToken(auth.token);
      } else {
        this.clearToken();
      }

      return auth;
    } catch (error) {
      this.clearToken();
      throw error;
    }
  }

  logout(): void {
    this.clearToken();
  }

  private persistToken(token: string): void {
    const normalizedToken = token.trim();
    this._token.set(normalizedToken);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.tokenStorageKey, normalizedToken);
    }
  }

  private clearToken(): void {
    this._token.set(null);

    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.tokenStorageKey);
    }
  }

  private readStoredToken(): string | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const storedToken = localStorage.getItem(this.tokenStorageKey);
    return storedToken?.trim() || null;
  }
}
