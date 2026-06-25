import { prisma } from '../db/prisma';

export const userIdentityRepository = {
  async list() {
    const identities = await prisma.userIdentity.findMany({
      orderBy: { username: 'asc' }
    });

    const systemRoleCuids = Array.from(new Set(identities.map((i) => i.system_role_cuid)));
    const systemRoles = await prisma.systemRoles.findMany({
      where: { cuid: { in: systemRoleCuids } }
    });

    const roleMap = new Map(systemRoles.map((r) => [r.cuid, r]));

    return identities.map((i) => ({
      ...i,
      system_role: roleMap.get(i.system_role_cuid)!
    }));
  },

  findByKeycloakSub(keycloak_sub: string) {
    return prisma.userIdentity.findUnique({ where: { keycloak_sub } });
  },

  async findAuthorizationContext(keycloak_sub: string) {
    const identity = await prisma.userIdentity.findUnique({
      where: { keycloak_sub }
    });

    if (!identity) return null;

    const system_role = await prisma.systemRoles.findUnique({
      where: { cuid: identity.system_role_cuid }
    });

    if (!system_role) return null;

    const role_permissions = await prisma.rolePermission.findMany({
      where: { system_role_cuid: system_role.cuid }
    });

    const permissionCuids = role_permissions.map((rp) => rp.permission_cuid);
    const permissions = await prisma.permissions.findMany({
      where: { cuid: { in: permissionCuids } }
    });

    const permissionMap = new Map(permissions.map((p) => [p.cuid, p]));

    return {
      ...identity,
      system_role: {
        ...system_role,
        role_permissions: role_permissions.map((rp) => ({
          ...rp,
          permission: permissionMap.get(rp.permission_cuid)!
        }))
      }
    };
  },

  async updateRole(keycloak_sub: string, system_role_cuid: string, updated_by?: string) {
    const identity = await prisma.userIdentity.update({
      where: { keycloak_sub },
      data: { system_role_cuid, updated_by }
    });

    const system_role = await prisma.systemRoles.findUnique({
      where: { cuid: system_role_cuid }
    });

    return {
      ...identity,
      system_role: system_role!
    };
  }
};
