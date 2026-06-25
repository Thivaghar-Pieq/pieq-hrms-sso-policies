import type { RequestHandler } from './$types';
import { fail, ok } from '$lib/server/api/responses';
import { getAuthorizationContext } from '$lib/server/authz/authorizationContext';

export const GET: RequestHandler = async ({ url }) => {
  const keycloak_sub = url.searchParams.get('keycloak_sub');
  if (!keycloak_sub) return fail('keycloak_sub is required', 400);

  let context;
  try {
    context = await getAuthorizationContext(keycloak_sub);
  } catch {
    return fail('Authorization service is currently unavailable (OPA unreachable)', 503);
  }

  if (!context) return fail('Authorization context not found', 404);

  return ok({
    keycloak_sub: context.keycloak_sub,
    navigation: context.navigation,
    policy_version: context.policy_version
  });
};
