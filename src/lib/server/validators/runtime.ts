import { asBody, invalid, requiredString, valid } from './types';

export function validateAuthorizeRequest(input: unknown) {
  const body = asBody(input);
  const errors: string[] = [];
  const keycloak_sub = requiredString(body, 'keycloak_sub', errors);
  const permission = requiredString(body, 'permission', errors);
  const resource = asBody(body.resource);

  if (errors.length) return invalid(errors);

  return valid({
    keycloak_sub,
    permission,
    resource
  });
}
