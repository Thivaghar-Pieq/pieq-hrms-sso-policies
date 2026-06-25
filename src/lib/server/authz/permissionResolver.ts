import { userIdentityRepository } from '../repositories/userIdentityRepository';

export async function resolvePermissionsForKeycloakSub(keycloak_sub: string) {
  const identity = await userIdentityRepository.findAuthorizationContext(keycloak_sub);

  if (!identity || !identity.account_status || !identity.system_role.status) {
    return null;
  }

  const permissions = identity.system_role.role_permissions
    .filter((rolePermission) => rolePermission.permission.status)
    .map((rolePermission) => rolePermission.permission.permission_key)
    .sort();

  return {
    keycloak_sub: identity.keycloak_sub,
    employee_cuid: identity.employee_cuid,
    role: {
      name: identity.system_role.name
    },
    permissions
  };
}
