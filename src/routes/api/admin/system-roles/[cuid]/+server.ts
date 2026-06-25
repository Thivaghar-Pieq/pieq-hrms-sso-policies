import type { RequestHandler } from './$types';
import { requireAuthzAdmin } from '$lib/server/authz/devAuthBoundary';
import { fail, ok, readJson } from '$lib/server/api/responses';
import { systemRoleService } from '$lib/server/services/systemRoleService';
import { validateSystemRole } from '$lib/server/validators/admin';

export const GET: RequestHandler = async ({ params }) => {
  const role = await systemRoleService.get(params.cuid);
  return role ? ok(role) : fail('System role not found', 404);
};

export const PUT: RequestHandler = async (event) => {
  const actor = requireAuthzAdmin(event);
  const validation = validateSystemRole(await readJson(event));

  if (!validation.ok) return fail('Invalid system role payload', 400, validation.errors);

  return ok(
    await systemRoleService.update(event.params.cuid, validation.value, actor.keycloak_sub)
  );
};
