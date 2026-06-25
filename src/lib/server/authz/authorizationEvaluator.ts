import { prisma } from '../db/prisma';
import { opaClient } from '../opa/opaClient';

export async function evaluateAuthorization(keycloak_sub: string, permission: string) {
  // 1. Resolve UserIdentity
  const identity = await prisma.userIdentity.findUnique({
    where: { keycloak_sub }
  });

  if (!identity || !identity.account_status) return null;

  // 2. Resolve SystemRole
  const role = await prisma.systemRoles.findUnique({
    where: { cuid: identity.system_role_cuid }
  });

  if (!role || !role.status) return null;

  // 3. Get active policy version
  const activePolicy = await prisma.policyVersion.findFirst({
    where: { status: 'PUBLISHED' }
  });

  if (!activePolicy) {
    return {
      allowed: false,
      policy_version: 'UNPUBLISHED',
      message: 'Authorization policy has not been published.'
    };
  }

  // 4. Evaluate via OPA
  const allowed = await opaClient.evaluateAllow({
    user: {
      keycloak_sub: identity.keycloak_sub,
      role: role.name
    },
    action: {
      permission
    }
  });

  return {
    allowed,
    policy_version: activePolicy.version
  };
}
