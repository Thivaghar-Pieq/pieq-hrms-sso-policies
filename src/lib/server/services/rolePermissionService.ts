import { permissionRepository } from '../repositories/permissionRepository';
import { rolePermissionRepository } from '../repositories/rolePermissionRepository';
import { systemRoleRepository } from '../repositories/systemRoleRepository';
import { writeAuditLog } from './auditService';

export const rolePermissionService = {
  listForRole: rolePermissionRepository.listForRole,

  async replaceForRole(
    system_role_cuid: string,
    permission_cuids: string[],
    actor_keycloak_sub: string,
    updated_by?: string
  ) {
    const role = await systemRoleRepository.findByCuid(system_role_cuid);
    if (!role) {
      return null;
    }

    const permissions = await permissionRepository.findManyByCuids(permission_cuids);
    if (permissions.length !== new Set(permission_cuids).size) {
      throw new Error('One or more permission_cuids do not exist');
    }

    const before = await rolePermissionRepository.listForRole(system_role_cuid);
    const after = await rolePermissionRepository.replaceForRole(
      system_role_cuid,
      permission_cuids,
      updated_by ?? actor_keycloak_sub
    );

    await writeAuditLog({
      actor_keycloak_sub,
      action: 'ROLE_PERMISSIONS_REPLACED',
      entity_type: 'SystemRoles',
      entity_cuid: system_role_cuid,
      before_data: before,
      after_data: after
    });

    return after;
  }
};
