import { TestBed } from '@angular/core/testing';
import { Api } from '../../api/api';
import { AuthService } from './auth-service';

describe('AuthService', () => {
  let service: AuthService;
  let invokeCount: number;
  let responseBody: unknown;

  const configureTestingModule = () => {
    TestBed.configureTestingModule({
      providers: [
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
