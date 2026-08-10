import 'reflect-metadata';
import { AppDataSource } from './data-source';
import {
  getTasksByProject,
  countTasksByStatus,
  getUsersWithTaskCounts,
  getTasksByTag,
  getOverdueTasks,
  getTopUsersByCompleted,
} from './queries';

async function main() {
  await AppDataSource.initialize();

  console.log('\n--- Q1: getTasksByProject(1) ---');
  console.log((await getTasksByProject(1)).map((t) => ({ id: t.id, title: t.title, dueDate: t.dueDate })));

  console.log('\n--- Q2: countTasksByStatus() ---');
  console.log(await countTasksByStatus());

  console.log('\n--- Q3: getUsersWithTaskCounts() ---');
  console.log(await getUsersWithTaskCounts());

  console.log('\n--- Q4: getTasksByTag("urgent") ---');
  console.log((await getTasksByTag('urgent')).map((t) => ({ id: t.id, title: t.title })));

  console.log('\n--- Q5: getOverdueTasks() ---');
  console.log(
    (await getOverdueTasks()).map((t) => ({
      id: t.id,
      title: t.title,
      dueDate: t.dueDate,
      assignee: t.assignee?.name ?? null,
    }))
  );

  console.log('\n--- Q6: getTopUsersByCompleted(3) ---');
  console.log(await getTopUsersByCompleted(3));

  await AppDataSource.destroy();
}

main().catch((err) => {
  console.error('Demo failed:', err);
  process.exit(1);
});
