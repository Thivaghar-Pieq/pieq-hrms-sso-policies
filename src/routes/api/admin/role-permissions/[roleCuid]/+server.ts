import type { RequestHandler } from './$types';
import { requireAuthzAdmin } from '$lib/server/authz/devAuthBoundary';
import { fail, ok, readJson } from '$lib/server/api/responses';
import { rolePermissionService } from '$lib/server/services/rolePermissionService';
import { validateRolePermissions } from '$lib/server/validators/admin';

export const GET: RequestHandler = async ({ params }) => {
  return ok(await rolePermissionService.listForRole(params.roleCuid));
};

export const PUT: RequestHandler = async (event) => {
  const actor = requireAuthzAdmin(event);
  const validation = validateRolePermissions(await readJson(event));

  if (!validation.ok) return fail('Invalid role permission payload', 400, validation.errors);

  try {
    const permissions = await rolePermissionService.replaceForRole(
      event.params.roleCuid,
      validation.value.permission_cuids,
      actor.keycloak_sub,
      validation.value.updated_by
    );

    return permissions ? ok(permissions) : fail('System role not found', 404);
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to update role permissions', 400);
  }
};
