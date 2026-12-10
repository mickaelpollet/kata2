import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Garde de rôle OIDC. Vérifie le rôle demandé pour le client concerné
 * (resource_access[<client>]) — et non plus en fusionnant les rôles de tous
 * les clients comme le faisait l'ancienne garde keycloak-angular.
 *
 * Le client vérifié est celui indiqué dans `data.client` de la route, ou à
 * défaut le client courant (claim `azp` de l'access token, c'est-à-dire le
 * client configuré dans le profil actif).
 */
export const canActivateAuthRole: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  _: RouterStateSnapshot
): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const requiredRole = route.data['role'] as string | undefined;
  if (!requiredRole) {
    return false;
  }

  if (!auth.isAuthenticated()) {
    return router.parseUrl('/forbidden');
  }

  const client = route.data['client'] as string | undefined;
  if (auth.hasClientRole(requiredRole, client)) {
    return true;
  }

  return router.parseUrl('/forbidden');
};
