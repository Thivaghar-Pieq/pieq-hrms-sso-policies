import { systemRoleService } from '$lib/server/services/systemRoleService';
import { permissionService } from '$lib/server/services/permissionService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  const [roles, permissions] = await Promise.all([
    systemRoleService.list(),
    permissionService.list()
  ]);

  return {
    roles,
    permissions
  };
};
