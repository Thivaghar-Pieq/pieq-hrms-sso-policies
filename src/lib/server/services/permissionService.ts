import { permissionRepository } from '../repositories/permissionRepository';
import { writeAuditLog } from './auditService';

type PermissionPayload = {
  permission_key: string;
  status?: boolean;
  created_by?: string;
  updated_by?: string;
};

export const permissionService = {
  list: permissionRepository.list,
  get: permissionRepository.findByCuid,

  async create(payload: PermissionPayload, actor_keycloak_sub: string) {
    const permission = await permissionRepository.create({
      permission_key: payload.permission_key,
      status: payload.status ?? true,
      created_by: payload.created_by ?? actor_keycloak_sub
    });

    await writeAuditLog({
      actor_keycloak_sub,
      action: 'PERMISSION_CREATED',
      entity_type: 'Permissions',
      entity_cuid: permission.cuid,
      after_data: permission
    });

    return permission;
  },

  async update(cuid: string, payload: PermissionPayload, actor_keycloak_sub: string) {
    const before = await permissionRepository.findByCuid(cuid);
    const permission = await permissionRepository.update(cuid, {
      permission_key: payload.permission_key,
      status: payload.status,
      updated_by: payload.updated_by ?? actor_keycloak_sub
    });

    await writeAuditLog({
      actor_keycloak_sub,
      action: 'PERMISSION_UPDATED',
      entity_type: 'Permissions',
      entity_cuid: permission.cuid,
      before_data: before ?? undefined,
      after_data: permission
    });

    return permission;
  }
};
