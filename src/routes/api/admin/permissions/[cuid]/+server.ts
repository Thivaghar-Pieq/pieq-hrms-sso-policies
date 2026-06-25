import type { RequestHandler } from './$types';
import { requireAuthzAdmin } from '$lib/server/authz/devAuthBoundary';
import { fail, ok, readJson } from '$lib/server/api/responses';
import { permissionService } from '$lib/server/services/permissionService';
import { validatePermission } from '$lib/server/validators/admin';

export const GET: RequestHandler = async ({ params }) => {
  const permission = await permissionService.get(params.cuid);
  return permission ? ok(permission) : fail('Permission not found', 404);
};

export const PUT: RequestHandler = async (event) => {
  const actor = requireAuthzAdmin(event);
  const validation = validatePermission(await readJson(event));

  if (!validation.ok) return fail('Invalid permission payload', 400, validation.errors);

  return ok(
    await permissionService.update(event.params.cuid, validation.value, actor.keycloak_sub)
  );
};
