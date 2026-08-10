# Task Manager — Week 7 (TypeORM)

The same Task Manager domain from Week 6, rebuilt against PostgreSQL using
TypeORM: typed entities, a committed migration (no `synchronize`), a
repository-based seed script, and six typed query functions.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your local Postgres credentials:
   ```bash
   cp .env.example .env
   ```
   `.env` is git-ignored — never commit real credentials.

3. Create an empty database:
   ```bash
   createdb -U postgres task_manager_typeorm
   ```

4. Run the migration (builds the full schema from empty):
   ```bash
   npm run migration:run
   ```

5. Seed it:
   ```bash
   npm run seed
   ```

6. Run the demo to see all six query functions execute:
   ```bash
   npm run demo
   ```

## Reverting

```bash
npm run migration:revert
```

Then re-run `migration:run` to confirm the migration is genuinely reversible
and repeatable.

## Reading the migration

`src/migrations/1722800000000-CreateTaskManagerSchema.ts` is written to
produce the exact same schema as Week 6's `schema.sql`:

- `users.email` and `tags.name` get `UNIQUE` constraints
- `tasks.status` is a real Postgres enum type (`tasks_status_enum`), not a
  plain string column — the ORM-side equivalent of last week's `CHECK`
- `tasks.priority` keeps a `CHECK (priority BETWEEN 1 AND 5)`
- `task_tags` has a **composite primary key** on `(task_id, tag_id)`
- `projects.owner_id` → `users.id` is `ON DELETE CASCADE`
- `tasks.project_id` → `projects.id` is `ON DELETE CASCADE`
- `tasks.assignee_id` → `users.id` is `ON DELETE SET NULL` (unassign, don't
  delete the task, when a user is removed)

Compare this file directly against Week 6's `schema.sql` — they should
produce equivalent databases.

## Repository API vs QueryBuilder

- `getTasksByProject`, `getTasksByTag`, `getOverdueTasks` — relation lookups,
  built with `createQueryBuilder` + `leftJoinAndSelect`/`innerJoin` to load
  relations in the same round trip (no N+1).
- `countTasksByStatus`, `getUsersWithTaskCounts`, `getTopUsersByCompleted` —
  aggregation (`COUNT`, `GROUP BY`) done in the database via
  `createQueryBuilder`, not pulled into JavaScript and counted manually.

`getUsersWithTaskCounts` uses a `LEFT JOIN` specifically so that a user with
zero tasks (Eve, in the seed data) still appears in the result with a count
of `0` — matching Week 6's query 3 exactly.

## Verified
Migration ran clean against an empty database. Seed script populated all
required volumes. All 6 query functions cross-checked against Week 6 SQL —
results match exactly, including zero-task users (Eve) and overdue task
filtering.