---
name: schema-change
description: Change the Witbits Supabase database (tables, columns, RLS policies, triggers, functions) - applies a migration to the live project and records it in supabase/schema.sql.
disable-model-invocation: true
---

# Change the database schema

`supabase/schema.sql` is the source of truth. Every change goes to the live project **and** into `schema.sql`, in the same task.

## 1. Inspect

- Read `supabase/schema.sql`.
- Check the live state with the Supabase MCP tools (`list_tables`, `list_migrations`). If live and `schema.sql` disagree, stop and tell the user before changing anything.

## 2. Write the SQL and check it against the rules

- **New table:** `alter table ... enable row level security;` plus explicit policies. No policy means no access, which is the safe default.
- **Policies:** say who (`to anon`, `to authenticated`) and use `(select auth.uid())`, not bare `auth.uid()`.
- **Anonymous users:** they have the `authenticated` role. Policies for data that only real accounts may touch must also check `(auth.jwt() ->> 'is_anonymous')::boolean is false`.
- **`cards`:** stays select-only for clients. `cards.likes` is written only by the `sync_card_likes` trigger.
- **Security definer functions:** add `set search_path = ''`, use schema-qualified names, and `revoke execute ... from public, anon, authenticated` when only triggers should call them.
- **Idempotent:** use `create ... if not exists`, `create or replace`, and `drop policy/trigger if exists` before `create`, matching `schema.sql`.
- **Indexes:** add one for every foreign key that isn't the leading column of the primary key.

## 3. Confirm with the user

Show the SQL and say what it changes and whether it can lose data (dropping or renaming columns or tables, changing types). Wait for approval: this writes to the live project.

## 4. Apply and record

1. Apply with the Supabase MCP `apply_migration` tool, with a snake_case name (e.g. `add_card_comments`).
2. Update `supabase/schema.sql` so that running it on a fresh database produces the new state. Edit the relevant section in place, with a short comment on the why, instead of appending migration-style `alter` statements.
3. If `supabase/seed.sql` no longer runs against the new schema, fix it. Keep it a small fixed sample.

## 5. Verify

- Run the Supabase MCP `get_advisors` tool for security and performance, and fix any new warnings.
- If the change affects the app's data, continue with `/new-api-hook`, and update `EventCard` in `src/data.d.ts` if card columns changed.
