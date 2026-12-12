import { environment } from '../../environments/environment';
import { provideAuth, withAppInitializerAuthCheck } from 'angular-auth-oidc-client';

// Lecture des profils depuis les cookies — reprise telle quelle du code actuel.
function getSelectedKeycloakProfile(): any {
    try {
        const profilesCookie = document.cookie.match(/(^| )keycloak-profiles=([^;]+)/);
        const selectedNameCookie = document.cookie.match(/(^| )keycloak-profile-selected=([^;]+)/);

        if (!profilesCookie) return null;

        const profiles = JSON.parse(decodeURIComponent(profilesCookie[2]));
        const selectedName = selectedNameCookie
            ? decodeURIComponent(selectedNameCookie[2])
            : profiles[0]?.name;

        const profile = Array.isArray(profiles)
            ? profiles.find(p => p.name === selectedName)
            : profiles[selectedName];

        return profile || null;
    } catch (e) {
        console.warn('Erreur lecture cookie profils Keycloak:', e);
        return null;
    }
}

export const provideOidcAuth = () => {
    const profile = getSelectedKeycloakProfile();
    const url = profile?.url || environment.KeycloakConfig.url;
    const realm = profile?.realm || environment.KeycloakConfig.realm;
    const clientId = profile?.clientId || environment.KeycloakConfig.clientId;
    const scope = profile?.scope || environment.KeycloakConfig.scope;

    return provideAuth(
        {
            config: {
                authority: `${url}/realms/${realm}`,
                redirectUrl: window.location.origin + '/',
                postLogoutRedirectUri: window.location.origin + '/',
                clientId,
                scope,
                responseType: 'code',
                // Renouvellement silencieux par refresh token (pas d'iframe).
                silentRenew: true,
                useRefreshToken: true,
                secureRoutes: ['http://localhost:8181'],
            },
        },
        withAppInitializerAuthCheck(),
    );
};
