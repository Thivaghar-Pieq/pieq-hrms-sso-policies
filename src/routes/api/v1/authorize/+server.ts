import type { RequestHandler } from './$types';
import { fail, ok, readJson } from '$lib/server/api/responses';
import { evaluateAuthorization } from '$lib/server/authz/authorizationEvaluator';
import { validateAuthorizeRequest } from '$lib/server/validators/runtime';

export const POST: RequestHandler = async (event) => {
  const validation = validateAuthorizeRequest(await readJson(event));

  if (!validation.ok) return fail('Invalid authorization payload', 400, validation.errors);

  let result;
  try {
    result = await evaluateAuthorization(
      validation.value.keycloak_sub,
      validation.value.permission
    );
  } catch {
    return fail('Authorization service is currently unavailable (OPA unreachable)', 503);
  }

  if (!result) return fail('Identity not found', 404);

  return ok(result);
};
