import { asBody, invalid, optionalBoolean, optionalString, requiredString, valid } from './types';

export function validateSystemRole(input: unknown) {
  const body = asBody(input);
  const errors: string[] = [];
  const name = requiredString(body, 'name', errors);

  if (errors.length) return invalid(errors);

  return valid({
    name,
    status: optionalBoolean(body, 'status'),
    updated_by: optionalString(body, 'updated_by'),
    created_by: optionalString(body, 'created_by')
  });
}

export function validatePermission(input: unknown) {
  const body = asBody(input);
  const errors: string[] = [];
  const permission_key = requiredString(body, 'permission_key', errors);

  if (errors.length) return invalid(errors);

  return valid({
    permission_key,
    status: optionalBoolean(body, 'status'),
    updated_by: optionalString(body, 'updated_by'),
    created_by: optionalString(body, 'created_by')
  });
}

export function validateRolePermissions(input: unknown) {
  const body = asBody(input);
  const permissions = body.permission_cuids;
  const errors: string[] = [];

  if (!Array.isArray(permissions) || !permissions.every((item) => typeof item === 'string')) {
    errors.push('permission_cuids must be an array of strings');
  }

  if (errors.length) return invalid(errors);

  return valid({
    permission_cuids: permissions as string[],
    updated_by: optionalString(body, 'updated_by')
  });
}

export function validateUserRoleUpdate(input: unknown) {
  const body = asBody(input);
  const errors: string[] = [];
  const system_role_cuid = requiredString(body, 'system_role_cuid', errors);

  if (errors.length) return invalid(errors);

  return valid({
    system_role_cuid,
    updated_by: optionalString(body, 'updated_by')
  });
}

export function validatePolicyPublish(input: unknown) {
  const body = asBody(input);
  const errors: string[] = [];
  const version = requiredString(body, 'version', errors);

  if (errors.length) return invalid(errors);

  return valid({
    version,
    bundle_hash: optionalString(body, 'bundle_hash'),
    published_by_keycloak_sub: optionalString(body, 'published_by_keycloak_sub')
  });
}
