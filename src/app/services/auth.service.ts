import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { EventTypes, OidcSecurityService, PublicEventsService } from 'angular-auth-oidc-client';
import { take } from 'rxjs';
import { jwtDecode } from 'jwt-decode';

export interface AccessTokenClaims {
    realm_access?: { roles: string[] };
    resource_access?: Record<string, { roles: string[] }>;
    [claim: string]: unknown;
}

/** Décodage JWT défensif : retourne null si le token est absent ou mal formé. */
function decodeJwtClaims<T extends object>(token: string | null): T | null {
    if (!token) return null;
    try {
        return jwtDecode<T>(token);
    } catch {
        return null;
    }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly oidc = inject(OidcSecurityService);
    private readonly events = inject(PublicEventsService);

    readonly isAuthenticated = signal(false);
    /** Le serveur OIDC a répondu au chargement de la configuration (document de discovery). */
    readonly serverAvailable = signal(false);
    /** Claims de l'ID token / userinfo */
    readonly userData = signal<Record<string, unknown> | null>(null);
    readonly accessToken = signal<string | null>(null);
    readonly idToken = signal<string | null>(null);
    readonly refreshToken = signal<string | null>(null);
    /** Claims décodés de l'access token (rôles Keycloak, azp, scope, exp/iat...). */
    readonly accessTokenClaims = computed<AccessTokenClaims | null>(() =>
        decodeJwtClaims<AccessTokenClaims>(this.accessToken())
    );
    /** Claims décodés de l'ID token (= userData). */
    readonly idTokenClaims = computed(() => this.userData());
    /** Claims décodés du refresh token. */
    readonly refreshTokenClaims = computed<Record<string, unknown> | null>(() =>
        decodeJwtClaims<Record<string, unknown>>(this.refreshToken())
    );

    readonly realmRoles = computed(() => this.accessTokenClaims()?.realm_access?.roles ?? []);
    readonly clientRoles = computed<Record<string, string[]>>(() => {
        const resourceAccess = this.accessTokenClaims()?.resource_access ?? {};
        return Object.fromEntries(
            Object.entries(resourceAccess).map(([client, value]) => [client, value.roles ?? []])
        );
    });
    /** Client pour lequel l'access token a été émis (authorized party) = le client configuré. */
    readonly currentClient = computed(() => {
        const azp = this.accessTokenClaims()?.['azp'];
        return typeof azp === 'string' ? azp : null;
    });

    /**
     * Délai d'inactivité avant déconnexion automatique (60 s — valeur historique
     * visée par l'ancien `sessionTimeout: 60000` ; ajustable par Mika).
     */
    private readonly inactivityTimeoutMs = 60_000;
    private inactivityTimer?: ReturnType<typeof setTimeout>;
    private readonly activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'] as const;
    private readonly onActivity = (): void => this.resetInactivityTimer();

    constructor() {
        // isAuthenticated$ émet à chaque événement d'autorisation (login, logout,
        // refresh silencieux réussi) : on resynchronise les tokens à chaque fois.
        this.oidc.isAuthenticated$.subscribe(({ isAuthenticated }) => {
            this.isAuthenticated.set(isAuthenticated);
            if (isAuthenticated) {
                this.serverAvailable.set(true);
            }
            this.syncTokens();
        });
        this.oidc.userData$.subscribe((result) => {
            this.userData.set((result?.userData as Record<string, unknown>) ?? null);
        });
        this.events.registerForEvents().subscribe(({ type }) => {
            if (type === EventTypes.ConfigLoaded || type === EventTypes.NewAuthenticationResult) {
                this.serverAvailable.set(true);
            } else if (type === EventTypes.ConfigLoadingFailed) {
                this.serverAvailable.set(false);
            }
            // Nouveau résultat d'authentification (login, refresh silencieux réussi) :
            // les tokens ont pu changer, on les resynchronise.
            if (type === EventTypes.NewAuthenticationResult || type === EventTypes.UserDataChanged) {
                this.syncTokens();
            }
        });

        // Déconnexion sur inactivité : suivi actif uniquement quand authentifié.
        effect(() => {
            if (this.isAuthenticated()) {
                this.startInactivityTracking();
            } else {
                this.stopInactivityTracking();
            }
        });
    }

    login(): void { this.oidc.authorize(); }
    // logoff() renvoie un Observable froid : il faut s'y abonner pour que la
    // déconnexion (RP-initiated logout + post_logout_redirect_uri) ait lieu.
    logout(): void { this.oidc.logoff().subscribe(); }
    refresh(): void { this.oidc.forceRefreshSession().subscribe(); }

    /** Rôle détenu pour un client donné (par défaut : le client courant, azp). */
    hasClientRole(role: string, client?: string): boolean {
        const target = client ?? this.currentClient();
        if (!target) return false;
        return (this.clientRoles()[target] ?? []).includes(role);
    }

    /** Lecture live (valeur courante au moment de l'appel, même après un refresh). */
    getAccessToken(): string | null { return this.accessToken(); }
    getIdToken(): string | null { return this.idToken(); }
    getRefreshToken(): string | null { return this.refreshToken(); }

    /**
     * Resynchronise les signaux de tokens depuis la librairie. En v20,
     * getAccessToken()/getIdToken()/getRefreshToken() renvoient des
     * observables à émission unique (valeur courante) : on s'y abonne avec
     * take(1) à chaque resynchronisation.
     */
    syncTokens(): void {
        this.oidc.getAccessToken().pipe(take(1)).subscribe((token) => this.accessToken.set(token || null));
        this.oidc.getIdToken().pipe(take(1)).subscribe((token) => this.idToken.set(token || null));
        this.oidc.getRefreshToken().pipe(take(1)).subscribe((token) => this.refreshToken.set(token || null));
    }

    private startInactivityTracking(): void {
        this.stopInactivityTracking();
        for (const eventName of this.activityEvents) {
            window.addEventListener(eventName, this.onActivity, { passive: true });
        }
        this.resetInactivityTimer();
    }

    private stopInactivityTracking(): void {
        if (this.inactivityTimer) {
            clearTimeout(this.inactivityTimer);
            this.inactivityTimer = undefined;
        }
        for (const eventName of this.activityEvents) {
            window.removeEventListener(eventName, this.onActivity);
        }
    }

    private resetInactivityTimer(): void {
        if (this.inactivityTimer) {
            clearTimeout(this.inactivityTimer);
        }
        if (!this.isAuthenticated()) return;
        this.inactivityTimer = setTimeout(() => this.logout(), this.inactivityTimeoutMs);
    }
}
