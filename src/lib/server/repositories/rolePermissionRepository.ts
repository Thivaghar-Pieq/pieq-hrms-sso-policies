import { prisma } from '../db/prisma';

export const rolePermissionRepository = {
  async listForRole(system_role_cuid: string) {
    const rolePermissions = await prisma.rolePermission.findMany({
      where: { system_role_cuid }
    });

    const permissionCuids = rolePermissions.map((rp) => rp.permission_cuid);
    const permissions = await prisma.permissions.findMany({
      where: { cuid: { in: permissionCuids } }
    });

    const permissionMap = new Map(permissions.map((p) => [p.cuid, p]));

    return rolePermissions
      .map((rp) => ({
        ...rp,
        permission: permissionMap.get(rp.permission_cuid)!
      }))
      .sort((a, b) => a.permission.permission_key.localeCompare(b.permission.permission_key));
  },

  async replaceForRole(system_role_cuid: string, permission_cuids: string[], updated_by?: string) {
    return prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { system_role_cuid } });

      if (permission_cuids.length) {
        await tx.rolePermission.createMany({
          data: permission_cuids.map((permission_cuid) => ({
            system_role_cuid,
            permission_cuid,
            created_by: updated_by,
            updated_by
          })),
          skipDuplicates: true
        });
      }

      const finalRolePermissions = await tx.rolePermission.findMany({
        where: { system_role_cuid }
      });

      const permissionCuidsToFetch = finalRolePermissions.map((rp) => rp.permission_cuid);
      const permissions = await tx.permissions.findMany({
        where: { cuid: { in: permissionCuidsToFetch } }
      });

      const permissionMap = new Map(permissions.map((p) => [p.cuid, p]));

      return finalRolePermissions
        .map((rp) => ({
          ...rp,
          permission: permissionMap.get(rp.permission_cuid)!
        }))
        .sort((a, b) => a.permission.permission_key.localeCompare(b.permission.permission_key));
    });
  }
};
