import { permissionService } from '$lib/server/services/permissionService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  const permissions = await permissionService.list();

  return {
    permissions
  };
};
