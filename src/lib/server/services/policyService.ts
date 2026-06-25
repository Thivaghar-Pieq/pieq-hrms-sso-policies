import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { prisma } from '../db/prisma';
import { policyRepository } from '../repositories/policyRepository';
import { writeAuditLog } from './auditService';

const NAVIGATION_BY_PERMISSION: Record<string, string[]> = {
  'employee:view': ['/employees'],
  'department:view': ['/departments'],
  'system-role:manage': ['/admin/system-roles'],
  'permission:manage': ['/admin/permissions'],
  'role-permission:manage': ['/admin/role-permissions'],
  'user-identity:manage': ['/admin/user-identities'],
  'policy:publish': ['/admin/policy-versions']
};

export const policyService = {
  async publish(
    _version_ignored: string,
    actor_keycloak_sub: string,
    _bundle_hash_ignored?: string,
    published_by_keycloak_sub?: string
  ) {
    // 1. Fetch active data
    const roles = await prisma.systemRoles.findMany({ where: { status: true } });
    const rolePermissions = await prisma.rolePermission.findMany();
    const permissions = await prisma.permissions.findMany({ where: { status: true } });

    const permissionMap = new Map(permissions.map((p) => [p.cuid, p.permission_key]));

    const rolesData: Record<string, { permissions: string[] }> = {};
    for (const role of roles) {
      const perms = rolePermissions
        .filter((rp) => rp.system_role_cuid === role.cuid)
        .map((rp) => permissionMap.get(rp.permission_cuid))
        .filter(Boolean) as string[];

      rolesData[role.name] = { permissions: perms };
    }

    // 2. Generate monotonically increasing version
    const lastVersion = await prisma.policyVersion.findFirst({
      orderBy: { id: 'desc' }
    });
    let nextVersionNumber = 1;
    if (lastVersion) {
      const match = lastVersion.version.match(/^v(\d+)$/);
      if (match) {
        nextVersionNumber = parseInt(match[1], 10) + 1;
      } else {
        nextVersionNumber = Number(lastVersion.id) + 1;
      }
    }
    const version = `v${nextVersionNumber}`;

    // 3. Construct data.json
    const bundleData = {
      hrms: {
        policy_version: version,
        roles: rolesData,
        navigation_by_permission: NAVIGATION_BY_PERMISSION
      }
    };

    const dataJson = JSON.stringify(bundleData, null, 2);
    const bundleHash = crypto.createHash('sha256').update(dataJson).digest('hex');

    // 4. Ensure directories and write files
    const bundleDir = path.resolve('opa');
    const policyDir = path.resolve(bundleDir, 'policy');
    await fs.mkdir(policyDir, { recursive: true });

    await fs.writeFile(path.resolve(bundleDir, 'data.json'), dataJson, 'utf-8');

    // 5. Write rego files if they don't exist (or overwrite to be safe)
    const authzRego = `package hrms.authz\n\ndefault allow = false\n\nallow {\n  some i\n  data.hrms.roles[input.user.role].permissions[i] == input.action.permission\n}`;
    await fs.writeFile(path.resolve(policyDir, 'authz.rego'), authzRego, 'utf-8');

    const navRego = `package hrms.ui\n\nnavigation[route] {\n  some i, j\n  perm := data.hrms.roles[input.user.role].permissions[i]\n  route := data.hrms.navigation_by_permission[perm][j]\n}`;
    await fs.writeFile(path.resolve(policyDir, 'navigation.rego'), navRego, 'utf-8');

    // 6. Create PolicyVersion in DB
    const policy = await policyRepository.publish(
      version,
      bundleHash,
      published_by_keycloak_sub ?? actor_keycloak_sub
    );

    // 7. Write Audit Log
    await writeAuditLog({
      actor_keycloak_sub,
      action: 'POLICY_PUBLISHED',
      entity_type: 'PolicyVersion',
      entity_cuid: policy.cuid,
      after_data: {
        ...policy,
        id: policy.id.toString()
      }
    });

    return policy;
  }
};
