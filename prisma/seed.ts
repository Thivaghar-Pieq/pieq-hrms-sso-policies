import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const roles = ['AUTHZ_ADMIN', 'HR', 'FINANCE', 'MANAGER', 'EMPLOYEE'];

const permissions = [
  'employee:view',
  'employee:create',
  'employee:update',
  'employee:delete',
  'employee-bank-details:view',
  'employee-bank-details:update',
  'employee-documents:view',
  'employee-documents:upload',
  'employee-documents:delete',
  'department:view',
  'department:manage',
  'designation:view',
  'designation:manage',
  'attendance:view',
  'attendance:create',
  'attendance:update',
  'attendance:delete',
  'leave-type:view',
  'leave-type:manage',
  'leave-policy:view',
  'leave-policy:manage',
  'holiday:view',
  'holiday:manage',
  'organization-location:view',
  'organization-location:manage',
  'shift:view',
  'shift:manage',
  'salary-component:view',
  'salary-component:manage',
  'system-role:manage',
  'permission:manage',
  'role-permission:manage',
  'user-identity:manage',
  'policy:publish'
];

async function main() {
  for (const name of roles) {
    await prisma.systemRoles.upsert({
      where: { name },
      update: { status: true },
      create: { name, created_by: 'seed' }
    });
  }

  for (const permission_key of permissions) {
    await prisma.permissions.upsert({
      where: { permission_key },
      update: { status: true },
      create: { permission_key, created_by: 'seed' }
    });
  }

  const authzAdmin = await prisma.systemRoles.findUniqueOrThrow({
    where: { name: 'AUTHZ_ADMIN' }
  });
  const seededPermissions = await prisma.permissions.findMany({
    where: { permission_key: { in: permissions } }
  });

  for (const permission of seededPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        system_role_cuid_permission_cuid: {
          system_role_cuid: authzAdmin.cuid,
          permission_cuid: permission.cuid
        }
      },
      update: {},
      create: {
        system_role_cuid: authzAdmin.cuid,
        permission_cuid: permission.cuid,
        created_by: 'seed'
      }
    });
  }

  await prisma.userIdentity.upsert({
    where: { keycloak_sub: 'test-authz-admin' },
    update: { system_role_cuid: authzAdmin.cuid },
    create: {
      keycloak_sub: 'test-authz-admin',
      username: 'testadmin',
      employee_cuid: 'test-employee-cuid',
      system_role_cuid: authzAdmin.cuid,
      created_by: 'seed'
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
