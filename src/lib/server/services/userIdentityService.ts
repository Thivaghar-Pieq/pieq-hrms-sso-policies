import { userIdentityRepository } from '../repositories/userIdentityRepository';
import { writeAuditLog } from './auditService';

export const userIdentityService = {
  list: userIdentityRepository.list,

  async updateRole(
    keycloak_sub: string,
    system_role_cuid: string,
    actor_keycloak_sub: string,
    updated_by?: string
  ) {
    const before = await userIdentityRepository.findByKeycloakSub(keycloak_sub);
    if (!before) {
      return null;
    }

    const after = await userIdentityRepository.updateRole(
      keycloak_sub,
      system_role_cuid,
      updated_by ?? actor_keycloak_sub
    );

    await writeAuditLog({
      actor_keycloak_sub,
      action: 'USER_IDENTITY_ROLE_UPDATED',
      entity_type: 'UserIdentity',
      entity_cuid: after.cuid,
      before_data: before,
      after_data: after
    });

    return after;
  }
};
