import { MigrationInterface, QueryRunner } from 'typeorm';

// Generated migration — inspected and committed per Week 7 requirements.
// Mirrors Week 6's schema.sql exactly: same tables, same constraints,
// same ON DELETE behavior. Compare this file against schema.sql line by
// line at the check-in.
export class CreateTaskManagerSchema1722800000000 implements MigrationInterface {
  name = 'CreateTaskManagerSchema1722800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // --- users ---
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL PRIMARY KEY,
        "name" text NOT NULL,
        "email" text NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )
    `);

    // --- projects ---
    await queryRunner.query(`
      CREATE TABLE "projects" (
        "id" SERIAL PRIMARY KEY,
        "name" text NOT NULL,
        "owner_id" integer NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "FK_projects_owner" FOREIGN KEY ("owner_id")
          REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // --- task_status enum ---
    await queryRunner.query(`
      CREATE TYPE "tasks_status_enum" AS ENUM ('todo', 'in_progress', 'done')
    `);

    // --- tasks ---
    await queryRunner.query(`
      CREATE TABLE "tasks" (
        "id" SERIAL PRIMARY KEY,
        "title" text NOT NULL,
        "description" text,
        "status" "tasks_status_enum" NOT NULL DEFAULT 'todo',
        "priority" integer NOT NULL,
        "project_id" integer NOT NULL,
        "assignee_id" integer,
        "due_date" date,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "FK_tasks_project" FOREIGN KEY ("project_id")
          REFERENCES "projects"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_tasks_assignee" FOREIGN KEY ("assignee_id")
          REFERENCES "users"("id") ON DELETE SET NULL,
        CONSTRAINT "CHK_tasks_priority" CHECK ("priority" BETWEEN 1 AND 5)
      )
    `);

    // --- tags ---
    await queryRunner.query(`
      CREATE TABLE "tags" (
        "id" SERIAL PRIMARY KEY,
        "name" text NOT NULL,
        CONSTRAINT "UQ_tags_name" UNIQUE ("name")
      )
    `);

    // --- task_tags (join table, composite PK) ---
    await queryRunner.query(`
      CREATE TABLE "task_tags" (
        "task_id" integer NOT NULL,
        "tag_id" integer NOT NULL,
        CONSTRAINT "PK_task_tags" PRIMARY KEY ("task_id", "tag_id"),
        CONSTRAINT "FK_task_tags_task" FOREIGN KEY ("task_id")
          REFERENCES "tasks"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_task_tags_tag" FOREIGN KEY ("tag_id")
          REFERENCES "tags"("id") ON DELETE CASCADE
      )
    `);

    // --- indexes, matching Week 6 ---
    await queryRunner.query(`CREATE INDEX "IDX_tasks_project_id" ON "tasks" ("project_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_tasks_assignee_id" ON "tasks" ("assignee_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_tasks_status" ON "tasks" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_task_tags_tag_id" ON "task_tags" ("tag_id")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Reverse order: drop dependents before what they depend on.
    await queryRunner.query(`DROP INDEX "IDX_task_tags_tag_id"`);
    await queryRunner.query(`DROP INDEX "IDX_tasks_status"`);
    await queryRunner.query(`DROP INDEX "IDX_tasks_assignee_id"`);
    await queryRunner.query(`DROP INDEX "IDX_tasks_project_id"`);
    await queryRunner.query(`DROP TABLE "task_tags"`);
    await queryRunner.query(`DROP TABLE "tags"`);
    await queryRunner.query(`DROP TABLE "tasks"`);
    await queryRunner.query(`DROP TYPE "tasks_status_enum"`);
    await queryRunner.query(`DROP TABLE "projects"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
