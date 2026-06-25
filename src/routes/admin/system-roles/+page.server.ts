import { systemRoleService } from '$lib/server/services/systemRoleService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  const roles = await systemRoleService.list();

  return {
    roles
  };
};
