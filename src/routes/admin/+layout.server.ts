import { requireAuthzAdmin } from '$lib/server/authz/devAuthBoundary';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
  // Ensure that all /admin/* routes require the admin authorization guard.
  const actor = requireAuthzAdmin(event);

  return {
    actor
  };
};
