import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import type { Roles } from '@app/api/generated/models';
import { AuthService } from '@app/core/auth/auth-service';
import { DashboardIdentityService } from './dashboard-identity.service';

describe('DashboardIdentityService', () => {
  let tokenPayloadState: ReturnType<typeof signal<Record<string, unknown> | null>>;
  let service: DashboardIdentityService;

  const configureTestingModule = () => {
    tokenPayloadState = signal<Record<string, unknown> | null>(null);

    TestBed.configureTestingModule({
      providers: [
        DashboardIdentityService,
        {
          provide: AuthService,
          useValue: {
            tokenPayload: tokenPayloadState.asReadonly(),
          } satisfies Pick<AuthService, 'tokenPayload'>,
        },
      ],
    });

    service = TestBed.inject(DashboardIdentityService);
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    configureTestingModule();
  });

  it('should expose empty claims and roles when there is no payload', () => {
    expect(service.identity()).toEqual({
      claims: {},
      roles: [],
    });
    expect(service.claims()).toEqual({});
    expect(service.roles()).toEqual([]);
  });

  it('should map claims from the token payload', () => {
    tokenPayloadState.set({
      sub: '42',
    });

    expect(service.claims()).toEqual({
      userId: 42,
    });
  });

  it('should ignore invalid subject values', () => {
    tokenPayloadState.set({
      sub: 'not-a-number',
    });

    expect(service.claims()).toEqual({});
  });

  it('should extract the single role claim', () => {
    tokenPayloadState.set({
      role: 'ROLE_USER',
    });
    expect(service.roles()).toEqual(['ROLE_USER' satisfies Roles]);
  });

  it('should ignore unknown role values', () => {
    tokenPayloadState.set({
      role: 'INVALID_ROLE',
    });

    expect(service.roles()).toEqual([]);
  });
});
