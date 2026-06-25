import type { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';

function toAuditJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (value === null) return null as any;
  if (typeof value === 'bigint') return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(toAuditJson).filter((item) => item !== undefined);
  if (typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).flatMap(([key, child]) => {
        const serialized = toAuditJson(child);
        return serialized === undefined ? [] : [[key, serialized]];
      })
    );
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  return String(value);
}

export async function writeAuditLog(input: {
  actor_keycloak_sub: string;
  action: string;
  entity_type: string;
  entity_cuid: string;
  before_data?: unknown;
  after_data?: unknown;
}) {
  return prisma.authorizationAuditLog.create({
    data: {
      actor_keycloak_sub: input.actor_keycloak_sub,
      action: input.action,
      entity_type: input.entity_type,
      entity_cuid: input.entity_cuid,
      before_data: toAuditJson(input.before_data),
      after_data: toAuditJson(input.after_data)
    }
  });
}
