import { computed } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { appPaths } from '../../app.paths';
import { authGuard } from './auth.guard';
import { AuthService } from './auth-service';

describe('authGuard', () => {
  const configureGuard = (isAuthenticated: boolean) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: computed(() => isAuthenticated),
          } satisfies Pick<AuthService, 'isAuthenticated'>,
        },
      ],
    });

    return TestBed.runInInjectionContext(() =>
      authGuard({} as never, { url: '/dashboard' } as never),
    );
  };

  it('allows authenticated users through', () => {
    const result = configureGuard(true);

    expect(result).toBe(true);
  });

  it('redirects unauthenticated users to login with a returnUrl', () => {
    const result = configureGuard(false) as UrlTree;
    const router = TestBed.inject(Router);

    expect(router.serializeUrl(result)).toBe(`${appPaths.login}?returnUrl=%2Fdashboard`);
  });
});
