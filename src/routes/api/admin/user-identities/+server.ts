import type { RequestHandler } from './$types';
import { ok } from '$lib/server/api/responses';
import { requireAuthzAdmin } from '$lib/server/authz/devAuthBoundary';
import { userIdentityService } from '$lib/server/services/userIdentityService';

export const GET: RequestHandler = async (event) => {
  requireAuthzAdmin(event);
  return ok(await userIdentityService.list());
};
