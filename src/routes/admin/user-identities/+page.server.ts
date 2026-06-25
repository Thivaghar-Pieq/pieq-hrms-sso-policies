import { userIdentityService } from '$lib/server/services/userIdentityService';
import { systemRoleService } from '$lib/server/services/systemRoleService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  const [identities, roles] = await Promise.all([
    userIdentityService.list(),
    systemRoleService.list()
  ]);

  return {
    identities,
    roles
  };
};
