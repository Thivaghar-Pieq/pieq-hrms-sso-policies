import { prisma } from '../db/prisma';
import { resolvePermissionsForKeycloakSub } from './permissionResolver';
import { opaClient } from '../opa/opaClient';

export async function getAuthorizationContext(keycloak_sub: string) {
  const context = await resolvePermissionsForKeycloakSub(keycloak_sub);

  if (!context) {
    return null;
  }

  const activePolicy = await prisma.policyVersion.findFirst({
    where: { status: 'PUBLISHED' }
  });

  let navigation: string[] = [];
  if (activePolicy) {
    navigation = await opaClient.getNavigation({
      user: { role: context.role.name }
    });
  }

  return {
    ...context,
    navigation,
    policy_version: activePolicy ? activePolicy.version : 'UNPUBLISHED'
  };
}
