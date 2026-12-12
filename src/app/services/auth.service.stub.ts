import { signal } from '@angular/core';
import type { AuthService } from './auth.service';

/**
 * Bouchon d'AuthService pour les tests unitaires des composants.
 * Les composants injectent AuthService (providedIn: 'root'), qui dépend de
 * OidcSecurityService — non fourni dans les modules de test.
 */
export function createAuthServiceStub(): AuthService {
  return {
    isAuthenticated: signal(false),
    serverAvailable: signal(false),
    userData: signal<Record<string, unknown> | null>(null),
    accessToken: signal<string | null>(null),
    idToken: signal<string | null>(null),
    refreshToken: signal<string | null>(null),
    accessTokenClaims: signal(null),
    idTokenClaims: signal<Record<string, unknown> | null>(null),
    refreshTokenClaims: signal<Record<string, unknown> | null>(null),
    realmRoles: signal<string[]>([]),
    clientRoles: signal<Record<string, string[]>>({}),
    currentClient: signal<string | null>(null),
    login: () => undefined,
    logout: () => undefined,
    refresh: () => undefined,
    hasClientRole: () => false,
    getAccessToken: () => null,
    getIdToken: () => null,
    getRefreshToken: () => null,
    syncTokens: () => undefined,
  } as unknown as AuthService;
}
