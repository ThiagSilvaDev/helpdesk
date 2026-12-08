import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { appPaths } from '@app/app.paths';
import { AuthenticationService } from '@app/api/generated/authentication/authentication.service';
import type { AuthLoginRequest, AuthResponse } from '@app/api/generated/models';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly authenticationService = inject(AuthenticationService);
  private readonly router = inject(Router);
  private readonly tokenStorageKey = 'auth.token';
  private readonly _token = signal<string | null>(this.readStoredToken());
  private expirationTimeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly token = this._token.asReadonly();
  readonly tokenPayload = computed<Record<string, unknown> | null>(() => {
    const token = this.token();
    return token ? this.decodeJwtPayload(token) : null;
  });
  readonly tokenExpiresAt = computed<number | null>(() =>
    this.readTokenExpiration(this.tokenPayload()),
  );
  readonly isAuthenticated = computed(
    () => this.token() !== null && !this.isTokenExpired(this.tokenExpiresAt()),
  );

  constructor() {
    effect((onCleanup) => {
      const token = this.token();
      const expiresAt = this.tokenExpiresAt();

      this.clearExpirationTimeout();
      if (!token || expiresAt === null) {
        return;
      }

      const timeoutMs = expiresAt - Date.now();
      if (timeoutMs <= 0) {
        void this.handleExpiredSession();
        return;
      }

      this.expirationTimeoutId = setTimeout(() => {
        void this.handleExpiredSession();
      }, timeoutMs);

      onCleanup(() => this.clearExpirationTimeout());
    });
  }

  async login(payload: AuthLoginRequest): Promise<AuthResponse> {
    try {
      const auth = await firstValueFrom(
        this.authenticationService.authenticateUserAndIssueToken(payload),
      );

      if (auth.accessToken?.trim()) {
        this.persistToken(auth.accessToken);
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

  async expireSession(): Promise<void> {
    await this.handleExpiredSession();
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
    this.clearExpirationTimeout();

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

  private decodeJwtPayload(token: string): Record<string, unknown> | null {
    const parts = token.split('.');
    if (parts.length < 2) {
      return null;
    }

    try {
      const normalizedPayload = parts[1].replaceAll('-', '+').replaceAll('_', '/');
      const paddedPayload = normalizedPayload.padEnd(
        normalizedPayload.length + ((4 - (normalizedPayload.length % 4)) % 4),
        '=',
      );
      const decodedPayload = atob(paddedPayload);
      const parsedPayload = JSON.parse(decodedPayload);

      return typeof parsedPayload === 'object' && parsedPayload !== null ? parsedPayload : null;
    } catch {
      return null;
    }
  }

  private readTokenExpiration(payload: Record<string, unknown> | null): number | null {
    if (!payload) {
      return null;
    }

    const exp = payload['exp'];
    if (typeof exp === 'number' && Number.isFinite(exp)) {
      return exp * 1000;
    }

    if (typeof exp === 'string' && /^\d+$/.test(exp)) {
      return Number(exp) * 1000;
    }

    return null;
  }

  private isTokenExpired(expiresAt: number | null): boolean {
    return expiresAt !== null && expiresAt <= Date.now();
  }

  private clearExpirationTimeout(): void {
    if (this.expirationTimeoutId !== null) {
      clearTimeout(this.expirationTimeoutId);
      this.expirationTimeoutId = null;
    }
  }

  private async handleExpiredSession(): Promise<void> {
    const expiresAt = this.tokenExpiresAt();
    if (!this.token() || !this.isTokenExpired(expiresAt)) {
      return;
    }

    const returnUrl = this.router.url.startsWith(appPaths.login) ? null : this.router.url;
    this.clearToken();

    await this.router.navigate([appPaths.login], {
      queryParams: returnUrl ? { returnUrl } : undefined,
      replaceUrl: true,
    });
  }
}
