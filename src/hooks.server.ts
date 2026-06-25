import type { Handle, HandleServerError } from '@sveltejs/kit';

// TODO(auth): This is a temporary development boundary. Replace it with verified
// Keycloak JWT validation and service-to-service authentication before production.
export const handle: Handle = async ({ event, resolve }) => {
  event.locals.keycloak_sub =
    event.request.headers.get('x-keycloak-sub') ??
    event.request.headers.get('x-authz-actor') ??
    undefined;

  return resolve(event);
};

export const handleError: HandleServerError = ({ error }) => {
  console.error('[Unhandled Error]', error);

  if (process.env.NODE_ENV === 'development') {
    return {
      message: error instanceof Error ? error.message : String(error)
    };
  }

  return {
    message: 'Internal Error'
  };
};
