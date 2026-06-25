import type { RequestEvent } from '@sveltejs/kit';

export type AuthenticatedActor = {
  keycloak_sub: string;
};

// TODO(auth): Replace this temporary development boundary with verified Keycloak
// tokens or service-to-service authentication before production.
export function getDevelopmentActor(event: RequestEvent): AuthenticatedActor {
  const keycloakSub =
    event.locals.keycloak_sub ??
    event.request.headers.get('x-keycloak-sub') ??
    event.request.headers.get('x-authz-actor') ??
    'development-authz-admin';

  return { keycloak_sub: keycloakSub };
}

// TODO(auth): Enforce AUTHZ_ADMIN membership once production authentication is wired.
export function requireAuthzAdmin(event: RequestEvent): AuthenticatedActor {
  return getDevelopmentActor(event);
}
