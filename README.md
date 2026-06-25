# pieq-hrms-authz-service

Standalone authorization service for PIEQ HRMS. Keycloak remains the authentication provider, while this service owns authorization-only data: user identities, system roles, permissions, role-permission mappings, policy versions, and authorization audit logs.

HRMS remains the owner of business data such as employees, departments, leave, attendance, payroll, and documents. `employee_cuid` is stored here only as an external reference.

## Stack

- SvelteKit with TypeScript
- SvelteKit adapter-node
- Prisma with PostgreSQL
- ESLint and Prettier
- Tailwind CSS
- Docker Compose for local PostgreSQL and OPA
- Yarn only

## Local Development

```bash
yarn install
docker compose up -d
yarn prisma migrate dev
yarn prisma db seed
yarn dev
```

Copy `.env.example` to `.env` before running Prisma commands.

## API Routes

Admin routes use a temporary `requireAuthzAdmin` guard placeholder:

- `GET /api/admin/system-roles`
- `POST /api/admin/system-roles`
- `GET /api/admin/system-roles/[cuid]`
- `PUT /api/admin/system-roles/[cuid]`
- `GET /api/admin/permissions`
- `POST /api/admin/permissions`
- `GET /api/admin/permissions/[cuid]`
- `PUT /api/admin/permissions/[cuid]`
- `GET /api/admin/role-permissions/[roleCuid]`
- `PUT /api/admin/role-permissions/[roleCuid]`
- `GET /api/admin/user-identities`
- `PUT /api/admin/user-identities/[keycloakSub]/role`
- `POST /api/admin/policies/publish`

Runtime routes currently evaluate permissions directly from the Prisma tables:

- `GET /api/v1/authorization-context?keycloak_sub=...`
- `POST /api/v1/authorize`
- `GET /api/v1/navigation?keycloak_sub=...`

Example authorization request:

```json
{
  "keycloak_sub": "user-keycloak-sub",
  "permission": "employee:create",
  "resource": {
    "employee_cuid": "optional"
  }
}
```

Example response:

```json
{
  "success": true,
  "data": {
    "allowed": true,
    "policy_version": "database-draft"
  }
}
```

## Security Notes

Do not trust `keycloak_sub` from unauthenticated public requests in production. The current development boundary reads `x-keycloak-sub` or `x-authz-actor` headers and falls back to `development-authz-admin`.

Before production:

- Replace the temporary development authentication boundary with verified Keycloak tokens or service-to-service authentication.
- Enforce real `AUTHZ_ADMIN` membership in `requireAuthzAdmin`.
- Require service-to-service authentication for runtime APIs.
- Generate OPA policy and navigation configuration, then decide when runtime evaluation should move from Prisma to OPA.

## OPA

The `opa` service and `opa/` folder are placeholders only. No Rego policies are included yet, and the SvelteKit application does not depend on OPA for runtime authorization in this foundation.

## Seed Data

The seed script creates these roles:

- `AUTHZ_ADMIN`
- `HR`
- `FINANCE`
- `MANAGER`
- `EMPLOYEE`

The request contained duplicate permission names, while `Permissions.permission_key` is uniquely constrained. The seed therefore creates unique action-style permission keys that preserve the intended HRMS authorization areas and match the runtime examples, such as `employee:view` and `employee:create`. Every seeded permission is assigned to `AUTHZ_ADMIN`.
