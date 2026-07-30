# Supabase Foundation & Database Infrastructure Architecture (Phase 6.1-A)

This document provides a highly detailed specification of the Supabase and PostgreSQL database foundation designed for **دماغ درش (Damagh Darsh)**.

---

## 1. Supabase Architecture

To support high-performance scaling while enforcing strict security constraints, the Supabase client initialization is decoupled into clear layers of access:

1. **Browser Client (`/src/lib/supabase/client.ts`)**:
   - Accesses environment variables with the Vite prefix (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`).
   - Uses lazy initialization to prevent crashes when running in local development mode without keys.
   
2. **Server Client (`/src/lib/supabase/server.ts`)**:
   - Accesses standard server environment variables via Node `process.env`.
   - Used for API routes, serverless edge functions, or server-side renders.

3. **Admin Client (`/src/lib/supabase/admin.ts`)**:
   - Uses the high-privilege `SUPABASE_SERVICE_ROLE_KEY`.
   - **Strict Security Barrier**: Automatically detects runtime environment; if imported/run on the client-side browser, it immediately throws a critical security error.

---

## 2. PostgreSQL Architecture

The database structure is designed to directly mirror and back up the Phase 6.0 SaaS contracts:

```
              ┌────────────────────────┐
              │      auth.users        │ (Managed by Supabase Auth)
              └───────────┬────────────┘
                          │ (one-to-one)
              ┌───────────▼────────────┐
              │        profiles        │
              └───────────┬────────────┘
                          │ (one-to-many)
              ┌───────────▼────────────┐
              │       workspaces       │
              └───────────┬────────────┘
                          │ (one-to-many)
              ┌───────────▼────────────┐
              │   workspace_members    │
              └────────────────────────┘
```

### Table Schemas

#### A. `profiles`
Represents application-level user profile metadata.
- `id` (UUID, PK, default: `gen_random_uuid()`): Unique profile identifier.
- `user_id` (UUID, UNIQUE, not null): Directly maps to Supabase `auth.users(id)` for auth isolation.
- `full_name` (TEXT, not null): User's full name.
- `nickname` (TEXT, nullable): Preferred alias.
- `avatar_url` (TEXT, nullable): Link to avatar storage.
- `bio` (TEXT, nullable): Brief biography.
- `subscription_tier` (VARCHAR, default `'free'`): Subscription tiers (`free`, `pro`, `business`, `enterprise`).
- `created_at` (TIMESTAMP WITH TIME ZONE, default `now()`).
- `updated_at` (TIMESTAMP WITH TIME ZONE, default `now()`).

#### B. `workspaces`
Represents independent SaaS tenants/workspaces.
- `id` (UUID, PK, default: `gen_random_uuid()`).
- `name` (TEXT, not null): Workspace name.
- `description` (TEXT, nullable).
- `owner_id` (UUID, not null, FK to `profiles(user_id)`).
- `subscription_tier` (VARCHAR, default `'free'`).
- `created_at` (TIMESTAMP WITH TIME ZONE, default `now()`).
- `updated_at` (TIMESTAMP WITH TIME ZONE, default `now()`).

#### C. `workspace_members`
Maps multi-user and multi-role relationships within workspaces.
- `id` (UUID, PK, default: `gen_random_uuid()`).
- `workspace_id` (UUID, FK to `workspaces(id)` on delete cascade).
- `user_id` (UUID, FK to `profiles(user_id)` on delete cascade).
- `role` (VARCHAR, default `'member'`): Access roles (`owner`, `admin`, `member`, `viewer`).
- `joined_at` (TIMESTAMP WITH TIME ZONE, default `now()`).
- **Unique Constraint**: `(workspace_id, user_id)` ensures a user cannot have multiple memberships in the same workspace.

---

## 3. Environment Variables

The system relies on framework-standard environment variables:

| Variable Name | Scope | Security | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Client & Server | Public | The Supabase Project URL. |
| `VITE_SUPABASE_ANON_KEY` | Client & Server | Public | Public anonymous key to execute queries. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server Only | **CRITICAL SECRET** | Private administration key. Must **NEVER** have a client prefix. |

---

## 4. Local Development Setup & Fallback Mode

The Supabase foundation is designed to be **entirely additive and backward-compatible**:
- **Offline Safety**: If the database URL or public keys are missing, the Supabase client returns `null` and details the issue in diagnostics.
- **Local Persisted State**: The existing `LocalStorage` state engine, user authentication mocks, and workspaces remain fully functional.
- Developers can code, test, and use the application offline without being forced to have a live Supabase instance during design iterations.

---

## 5. Migration Strategy

All database schema upgrades are **deterministic, source-controlled, and repeatable**:
- Located in `/supabase/migrations/` using incremental ISO timestamps (`YYYYMMDDHHMMSS_name.sql`).
- Can be run through the Supabase CLI (`supabase migration up`) or directly within the Supabase SQL Editor.

---

## 6. Database Naming Conventions

- **Snake Case**: All database tables, columns, constraints, and indexes must use snake_case (`display_name`, `subscription_tier`).
- **Singular/Plural**: Use plural names for tables (`profiles`, `workspaces`, `workspace_members`).
- **UTC Timestamps**: All timestamp columns must store timezone-aware UTC values (`TIMESTAMP WITH TIME ZONE`).

---

## 7. Type Generation Strategy

- Database types are structured in `/src/types/database.types.ts`.
- Outlines exact typings for Rows, Inserts, and Updates.
- Mapping functions (`mapDbProfileToDomain`, etc.) convert database snake_case structures into the application's clean camelCase TypeScript contracts.

---

## 8. Row-Level Security (RLS) & Security Boundaries

Although RLS policies are **not activated** in this foundation phase to prevent premature blocking during staging, the schemas are mathematically structured to support safe, tenant-isolated authorization checks:

```sql
-- Conceptual workspace RLS rule template:
CREATE POLICY tenant_isolation_policy ON some_workspace_data
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM workspace_members
            WHERE workspace_members.workspace_id = some_workspace_data.workspace_id
              AND workspace_members.user_id = auth.uid()
        )
    );
```

Every database table representing user data must hold a `workspace_id` or `user_id` column to allow easy verification through the hierarchy: **User → Workspace Membership → Workspace Data**.

---

## 9. Future Integration Roadmap

- **Phase 6.1-B (Real Authentication)**: Connect Supabase Auth, build Login/Signup/Reset UI, sync Auth state triggers, and manage session lifecycles.
- **Phase 6.1-C (Cloud Sync Service)**: Implement an offline-first transactional queue mapping local transactions to Supabase tables.
- **Phase 6.1-D (RLS Execution)**: Activate PostgreSQL RLS triggers to seal each workspace tenant cleanly.
