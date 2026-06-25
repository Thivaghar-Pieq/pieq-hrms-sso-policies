import type { RequestHandler } from './$types';
import { requireAuthzAdmin } from '$lib/server/authz/devAuthBoundary';
import { created, fail, ok, readJson } from '$lib/server/api/responses';
import { systemRoleService } from '$lib/server/services/systemRoleService';
import { validateSystemRole } from '$lib/server/validators/admin';

export const GET: RequestHandler = async () => {
  return ok(await systemRoleService.list());
};

export const POST: RequestHandler = async (event) => {
  const actor = requireAuthzAdmin(event);
  const validation = validateSystemRole(await readJson(event));

  if (!validation.ok) return fail('Invalid system role payload', 400, validation.errors);

  return created(await systemRoleService.create(validation.value, actor.keycloak_sub));
};
