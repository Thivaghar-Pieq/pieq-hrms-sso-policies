import { systemRoleRepository } from '../repositories/systemRoleRepository';
import { writeAuditLog } from './auditService';

type RolePayload = {
  name: string;
  status?: boolean;
  created_by?: string;
  updated_by?: string;
};

export const systemRoleService = {
  list: systemRoleRepository.list,
  get: systemRoleRepository.findByCuid,

  async create(payload: RolePayload, actor_keycloak_sub: string) {
    const role = await systemRoleRepository.create({
      name: payload.name,
      status: payload.status ?? true,
      created_by: payload.created_by ?? actor_keycloak_sub
    });

    await writeAuditLog({
      actor_keycloak_sub,
      action: 'SYSTEM_ROLE_CREATED',
      entity_type: 'SystemRoles',
      entity_cuid: role.cuid,
      after_data: role
    });

    return role;
  },

  async update(cuid: string, payload: RolePayload, actor_keycloak_sub: string) {
    const before = await systemRoleRepository.findByCuid(cuid);
    const role = await systemRoleRepository.update(cuid, {
      name: payload.name,
      status: payload.status,
      updated_by: payload.updated_by ?? actor_keycloak_sub
    });

    await writeAuditLog({
      actor_keycloak_sub,
      action: 'SYSTEM_ROLE_UPDATED',
      entity_type: 'SystemRoles',
      entity_cuid: role.cuid,
      before_data: before ?? undefined,
      after_data: role
    });

    return role;
  }
};
