import { prisma } from '../db/prisma';

export const policyRepository = {
  async publish(version: string, bundle_hash?: string, published_by_keycloak_sub?: string) {
    return prisma.$transaction(async (tx) => {
      await tx.policyVersion.updateMany({
        where: { status: 'PUBLISHED' },
        data: { status: 'SUPERSEDED' }
      });

      return tx.policyVersion.upsert({
        where: { version },
        update: {
          status: 'PUBLISHED',
          bundle_hash,
          published_at: new Date(),
          published_by_keycloak_sub,
          updated_by: published_by_keycloak_sub
        },
        create: {
          version,
          status: 'PUBLISHED',
          bundle_hash,
          published_at: new Date(),
          published_by_keycloak_sub,
          created_by: published_by_keycloak_sub
        }
      });
    });
  }
};
