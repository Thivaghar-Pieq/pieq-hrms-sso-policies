import type { RequestHandler } from './$types';
import { requireAuthzAdmin } from '$lib/server/authz/devAuthBoundary';
import { fail, ok, readJson } from '$lib/server/api/responses';
import { userIdentityService } from '$lib/server/services/userIdentityService';
import { validateUserRoleUpdate } from '$lib/server/validators/admin';

export const PUT: RequestHandler = async (event) => {
  const actor = requireAuthzAdmin(event);
  const validation = validateUserRoleUpdate(await readJson(event));

  if (!validation.ok) return fail('Invalid user identity role payload', 400, validation.errors);

  const identity = await userIdentityService.updateRole(
    event.params.keycloakSub,
    validation.value.system_role_cuid,
    actor.keycloak_sub,
    validation.value.updated_by
  );

  return identity ? ok(identity) : fail('User identity not found', 404);
};
