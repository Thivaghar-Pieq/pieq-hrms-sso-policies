import type { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';

export const permissionRepository = {
  list() {
    return prisma.permissions.findMany({ orderBy: { permission_key: 'asc' } });
  },

  findByCuid(cuid: string) {
    return prisma.permissions.findUnique({ where: { cuid } });
  },

  create(data: Prisma.PermissionsCreateInput) {
    return prisma.permissions.create({ data });
  },

  update(cuid: string, data: Prisma.PermissionsUpdateInput) {
    return prisma.permissions.update({ where: { cuid }, data });
  },

  findManyByCuids(cuids: string[]) {
    return prisma.permissions.findMany({ where: { cuid: { in: cuids } } });
  }
};
