import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { signal } from '@angular/core';
import { appPaths } from '../../app.paths';
import { adminGuard } from './admin.guard';
import { AuthService } from './auth-service';

describe('adminGuard', () => {
  const configureGuard = (payload: Record<string, unknown> | null) => {
    const tokenPayloadState = signal<Record<string, unknown> | null>(payload);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            tokenPayload: tokenPayloadState.asReadonly(),
          } satisfies Pick<AuthService, 'tokenPayload'>,
        },
      ],
    });

    return TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('allows admin users through', () => {
    const result = configureGuard({ role: 'ROLE_ADMIN' });

    expect(result).toBe(true);
  });

  it('redirects non-admin users to the dashboard', () => {
    const result = configureGuard({ role: 'ROLE_TECHNICIAN' }) as UrlTree;
    const router = TestBed.inject(Router);

    expect(router.serializeUrl(result)).toBe(appPaths.dashboard);
  });

  it('redirects anonymous payloads to the dashboard', () => {
    const result = configureGuard(null) as UrlTree;
    const router = TestBed.inject(Router);

    expect(router.serializeUrl(result)).toBe(appPaths.dashboard);
  });
});
