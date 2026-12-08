import { computed } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { appPaths } from '../../app.paths';
import { AuthService } from './auth-service';
import { loggedOutOnlyGuard } from './logged-out-only.guard';

describe('loggedOutOnlyGuard', () => {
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

    return TestBed.runInInjectionContext(() => loggedOutOnlyGuard({} as never, {} as never));
  };

  it('allows logged out users through', () => {
    const result = configureGuard(false);

    expect(result).toBe(true);
  });

  it('redirects authenticated users to the dashboard', () => {
    const result = configureGuard(true) as UrlTree;
    const router = TestBed.inject(Router);

    expect(router.serializeUrl(result)).toBe(appPaths.dashboard);
  });
});
