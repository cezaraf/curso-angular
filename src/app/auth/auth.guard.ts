import { CanActivateFn } from '@angular/router';
import { AuthGuardData, createAuthGuard } from 'keycloak-angular';

/**
 * Libera a rota só para usuário autenticado.
 * Sem sessão, manda para a tela de login do Keycloak e volta para a mesma URL depois.
 */
export const authGuard = createAuthGuard<CanActivateFn>(
  async (_route, state, { authenticated, keycloak }: AuthGuardData) => {
    if (authenticated) {
      return true;
    }
    await keycloak.login({
      redirectUri: new URL(state.url.replace(/^\//, ''), document.baseURI).href,
    });
    return false;
  },
);
