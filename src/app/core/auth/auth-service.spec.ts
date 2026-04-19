import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Api } from '../../api/api';
import { AuthService } from './auth-service';
import { appPaths, appRoutePaths } from '../../app.paths';
import { vi } from 'vitest';

@Component({
  template: '',
})
class TestPageComponent {}

describe('AuthService', () => {
  let service: AuthService;
  let invokeCount: number;
  let responseBody: unknown;

  const createJwt = (payload: object): string => {
    const encodedPayload = btoa(JSON.stringify(payload))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replaceAll('=', '');

    return `header.${encodedPayload}.signature`;
  };

  const configureTestingModule = () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: appRoutePaths.login, component: TestPageComponent },
          { path: appRoutePaths.dashboard, component: TestPageComponent },
        ]),
        AuthService,
        {
          provide: Api,
          useValue: {
            invoke$Response: async () => {
              invokeCount += 1;
              return { body: responseBody } as never;
            },
          } satisfies Pick<Api, 'invoke$Response'>,
        },
      ],
    });
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
    vi.useRealTimers();
    invokeCount = 0;
    responseBody = { token: 'jwt-token' };

    configureTestingModule();

    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should persist the returned token', async () => {
    await service.login({
      email: 'agent@example.com',
      password: 'secret123',
    });

    expect(invokeCount).toBe(1);
    expect(service.token()).toBe('jwt-token');
    expect(localStorage.getItem('auth.token')).toBe('jwt-token');
  });

  it('should trim stored tokens before exposing authenticated state', () => {
    TestBed.resetTestingModule();
    localStorage.setItem('auth.token', '  jwt-token  ');
    configureTestingModule();

    const reloadedService = TestBed.inject(AuthService);

    expect(reloadedService.token()).toBe('jwt-token');
    expect(reloadedService.isAuthenticated()).toBe(true);
  });

  it('should ignore blank stored tokens', () => {
    TestBed.resetTestingModule();
    localStorage.setItem('auth.token', '   ');
    configureTestingModule();

    const reloadedService = TestBed.inject(AuthService);

    expect(reloadedService.token()).toBeNull();
    expect(reloadedService.isAuthenticated()).toBe(false);
  });

  it('should expose the decoded token payload for valid jwt tokens', () => {
    TestBed.resetTestingModule();
    localStorage.setItem(
      'auth.token',
      createJwt({ email: 'agent@example.com', role: 'ROLE_ADMIN', sub: '42' }),
    );
    configureTestingModule();

    const reloadedService = TestBed.inject(AuthService);

    expect(reloadedService.tokenPayload()).toEqual({
      email: 'agent@example.com',
      role: 'ROLE_ADMIN',
      sub: '42',
    });
  });

  it('should return null payload for malformed jwt tokens', () => {
    TestBed.resetTestingModule();
    localStorage.setItem('auth.token', 'not-a-jwt');
    configureTestingModule();

    const reloadedService = TestBed.inject(AuthService);

    expect(reloadedService.tokenPayload()).toBeNull();
  });

  it('should treat expired tokens as unauthenticated', () => {
    TestBed.resetTestingModule();
    localStorage.setItem(
      'auth.token',
      createJwt({ exp: Math.floor(Date.now() / 1000) - 60, sub: '42' }),
    );
    configureTestingModule();

    const reloadedService = TestBed.inject(AuthService);

    expect(reloadedService.isAuthenticated()).toBe(false);
  });

  it('should redirect to login when the token expires while the app is open', async () => {
    vi.useFakeTimers();
    TestBed.resetTestingModule();
    localStorage.setItem(
      'auth.token',
      createJwt({ exp: Math.floor(Date.now() / 1000) + 1, sub: '42' }),
    );
    configureTestingModule();

    const reloadedService = TestBed.inject(AuthService);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/dashboard');

    vi.advanceTimersByTime(1200);
    await vi.runAllTimersAsync();

    expect(reloadedService.token()).toBeNull();
    expect(router.url).toBe(`${appPaths.login}?returnUrl=%2Fdashboard`);
  });

  it('should clear the token when the backend response has no usable token', async () => {
    responseBody = { message: 'logged in' };

    await service.login({
      email: 'agent@example.com',
      password: 'secret123',
    });

    expect(service.token()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('auth.token')).toBeNull();
  });
});
