import { AppDataSource } from './data-source';
import { Task, TaskStatus } from './entities/Task';
import { User } from './entities/User';

const taskRepo = () => AppDataSource.getRepository(Task);
const userRepo = () => AppDataSource.getRepository(User);

// --------------------------------------------------------------
// Q1. All tasks for a given project, ordered by due date ascending,
//     NULLs last. Repository API — simple lookup, no aggregation.
// --------------------------------------------------------------
export async function getTasksByProject(projectId: number): Promise<Task[]> {
  return taskRepo()
    .createQueryBuilder('task')
    .leftJoinAndSelect('task.assignee', 'assignee')
    .where('task.project = :projectId', { projectId })
    // Postgres puts NULLs last by default with ASC only if told to;
    // be explicit so behavior matches Week 6's query exactly.
    .orderBy('task.dueDate', 'ASC', 'NULLS LAST')
    .getMany();
}

// --------------------------------------------------------------
// Q2. Count of tasks per status. QueryBuilder — aggregation belongs
//     in the database, not counted in JavaScript.
// --------------------------------------------------------------
export async function countTasksByStatus(): Promise<
  { status: string; count: number }[]
> {
  const rows = await taskRepo()
    .createQueryBuilder('task')
    .select('task.status', 'status')
    .addSelect('COUNT(*)', 'count')
    .groupBy('task.status')
    .orderBy('task.status', 'ASC')
    .getRawMany();

  return rows.map((r) => ({ status: r.status, count: Number(r.count) }));
}

// --------------------------------------------------------------
// Q3. Every user with their assigned task count — users with zero
//     tasks must still appear, which requires a LEFT JOIN.
//     QueryBuilder — aggregation with a LEFT JOIN.
// --------------------------------------------------------------
export async function getUsersWithTaskCounts(): Promise<
  { userId: number; name: string; taskCount: number }[]
> {
  const rows = await userRepo()
    .createQueryBuilder('user')
    .leftJoin('user.tasks', 'task')
    .select('user.id', 'userId')
    .addSelect('user.name', 'name')
    .addSelect('COUNT(task.id)', 'taskCount')
    .groupBy('user.id')
    .addGroupBy('user.name')
    .orderBy('"taskCount"', 'DESC')
    .addOrderBy('user.name', 'ASC')
    .getRawMany();

  return rows.map((r) => ({
    userId: Number(r.userId),
    name: r.name,
    taskCount: Number(r.taskCount),
  }));
}

// --------------------------------------------------------------
// Q4. All tasks carrying a given tag name, joined through task_tags.
//     Repository API — a straightforward relation lookup.
// --------------------------------------------------------------
export async function getTasksByTag(tagName: string): Promise<Task[]> {
  return taskRepo()
    .createQueryBuilder('task')
    .innerJoin('task.tags', 'tag', 'tag.name = :tagName', { tagName })
    .leftJoinAndSelect('task.tags', 'allTags')
    .getMany();
}

// --------------------------------------------------------------
// Q5. Overdue tasks — due date before today and status not done —
//     with the assignee's name. Repository `find` with `relations`
//     loads the assignee in the same round trip (no N+1).
// --------------------------------------------------------------
export async function getOverdueTasks(): Promise<Task[]> {
  return taskRepo()
    .createQueryBuilder('task')
    .leftJoinAndSelect('task.assignee', 'assignee')
    .where('task.dueDate < CURRENT_DATE')
    .andWhere('task.status != :done', { done: TaskStatus.DONE })
    .orderBy('task.dueDate', 'ASC')
    .getMany();
}

// --------------------------------------------------------------
// Q6. Top N users by number of completed tasks. QueryBuilder —
//     aggregation with a filter, ordering, and a limit.
// --------------------------------------------------------------
export async function getTopUsersByCompleted(
  limit: number
): Promise<{ userId: number; name: string; done: number }[]> {
  const rows = await userRepo()
    .createQueryBuilder('user')
    .innerJoin('user.tasks', 'task', 'task.status = :done', {
      done: TaskStatus.DONE,
    })
    .select('user.id', 'userId')
    .addSelect('user.name', 'name')
    .addSelect('COUNT(task.id)', 'done')
    .groupBy('user.id')
    .addGroupBy('user.name')
    .orderBy('"done"', 'DESC')
    .limit(limit)
    .getRawMany();

  return rows.map((r) => ({
    userId: Number(r.userId),
    name: r.name,
    done: Number(r.done),
  }));
}
