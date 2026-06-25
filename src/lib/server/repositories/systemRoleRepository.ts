import type { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';

export const systemRoleRepository = {
  list() {
    return prisma.systemRoles.findMany({ orderBy: { name: 'asc' } });
  },

  findByCuid(cuid: string) {
    return prisma.systemRoles.findUnique({ where: { cuid } });
  },

  create(data: Prisma.SystemRolesCreateInput) {
    return prisma.systemRoles.create({ data });
  },

  update(cuid: string, data: Prisma.SystemRolesUpdateInput) {
    return prisma.systemRoles.update({ where: { cuid }, data });
  }
};
