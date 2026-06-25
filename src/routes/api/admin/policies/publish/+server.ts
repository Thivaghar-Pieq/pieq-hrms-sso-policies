import type { RequestHandler } from './$types';
import { requireAuthzAdmin } from '$lib/server/authz/devAuthBoundary';
import { fail, ok, readJson } from '$lib/server/api/responses';
import { policyService } from '$lib/server/services/policyService';
import { validatePolicyPublish } from '$lib/server/validators/admin';

export const POST: RequestHandler = async (event) => {
  const actor = requireAuthzAdmin(event);
  const validation = validatePolicyPublish(await readJson(event));

  if (!validation.ok) return fail('Invalid policy publish payload', 400, validation.errors);

  const policy = await policyService.publish(
    validation.value.version,
    actor.keycloak_sub,
    validation.value.bundle_hash,
    validation.value.published_by_keycloak_sub
  );

  return ok(policy);
};
