import 'reflect-metadata';
import { AppDataSource } from './data-source';
import { User } from './entities/User';
import { Project } from './entities/Project';
import { Task, TaskStatus } from './entities/Task';
import { Tag } from './entities/Tag';

async function seed() {
  await AppDataSource.initialize();

  const userRepo = AppDataSource.getRepository(User);
  const projectRepo = AppDataSource.getRepository(Project);
  const taskRepo = AppDataSource.getRepository(Task);
  const tagRepo = AppDataSource.getRepository(Tag);

  // Clear existing data (children first) so this script is re-runnable.
  await AppDataSource.query('TRUNCATE TABLE task_tags, tasks, tags, projects, users RESTART IDENTITY CASCADE');

  // --- users (5) ---
  const [alice, bilal, carla, daniyal, eve] = await userRepo.save([
    userRepo.create({ name: 'Alice Khan', email: 'alice@example.com' }),
    userRepo.create({ name: 'Bilal Ahmed', email: 'bilal@example.com' }),
    userRepo.create({ name: 'Carla Gomez', email: 'carla@example.com' }),
    userRepo.create({ name: 'Daniyal Raza', email: 'daniyal@example.com' }),
    userRepo.create({ name: 'Eve Malik', email: 'eve@example.com' }), // zero tasks, intentionally
  ]);

  // --- projects (3, one with no tasks) ---
  const [websiteRedesign, mobileAppLaunch, marketingRevamp] = await projectRepo.save([
    projectRepo.create({ name: 'Website Redesign', owner: alice }),
    projectRepo.create({ name: 'Mobile App Launch', owner: bilal }),
    projectRepo.create({ name: 'Marketing Site Revamp', owner: carla }), // stays empty
  ]);

  // --- tags (6) ---
  const [bug, feature, urgent, frontend, backend, design] = await tagRepo.save([
    tagRepo.create({ name: 'bug' }),
    tagRepo.create({ name: 'feature' }),
    tagRepo.create({ name: 'urgent' }),
    tagRepo.create({ name: 'frontend' }),
    tagRepo.create({ name: 'backend' }),
    tagRepo.create({ name: 'design' }),
  ]);

  // --- tasks (15) — same shape as Week 6's seed.sql ---
  const taskDefs = [
    { title: 'Set up project repo', status: TaskStatus.DONE, priority: 2, project: websiteRedesign, assignee: alice, dueDate: '2026-06-01', tags: [backend] },
    { title: 'Design homepage mockup', status: TaskStatus.DONE, priority: 3, project: websiteRedesign, assignee: carla, dueDate: '2026-06-10', tags: [design] },
    { title: 'Build homepage layout', status: TaskStatus.IN_PROGRESS, priority: 3, project: websiteRedesign, assignee: alice, dueDate: '2026-07-20', tags: [frontend, feature] },
    { title: 'Fix nav bar overlap bug', status: TaskStatus.TODO, priority: 4, project: websiteRedesign, assignee: null, dueDate: '2026-07-15', tags: [bug, frontend, urgent] },
    { title: 'Write homepage copy', status: TaskStatus.TODO, priority: 2, project: websiteRedesign, assignee: daniyal, dueDate: '2026-08-20', tags: [frontend] },
    { title: 'Set up analytics', status: TaskStatus.TODO, priority: 1, project: websiteRedesign, assignee: null, dueDate: null, tags: [backend] },
    { title: 'Accessibility audit', status: TaskStatus.TODO, priority: 3, project: websiteRedesign, assignee: carla, dueDate: '2026-07-01', tags: [frontend, design] },
    { title: 'Optimize image loading', status: TaskStatus.IN_PROGRESS, priority: 2, project: websiteRedesign, assignee: alice, dueDate: '2026-08-15', tags: [frontend] },
    { title: 'Scaffold mobile app project', status: TaskStatus.DONE, priority: 2, project: mobileAppLaunch, assignee: bilal, dueDate: '2026-06-05', tags: [backend] },
    { title: 'Build login screen', status: TaskStatus.IN_PROGRESS, priority: 4, project: mobileAppLaunch, assignee: bilal, dueDate: '2026-07-25', tags: [frontend, feature] },
    { title: 'Integrate push notifications', status: TaskStatus.TODO, priority: 5, project: mobileAppLaunch, assignee: null, dueDate: '2026-07-10', tags: [backend, urgent] },
    { title: 'Fix crash on app launch', status: TaskStatus.TODO, priority: 5, project: mobileAppLaunch, assignee: daniyal, dueDate: '2026-07-05', tags: [bug, urgent] },
    { title: 'Write onboarding flow', status: TaskStatus.TODO, priority: 3, project: mobileAppLaunch, assignee: bilal, dueDate: '2026-08-25', tags: [feature] },
    { title: 'App store submission checklist', status: TaskStatus.TODO, priority: 2, project: mobileAppLaunch, assignee: null, dueDate: null, tags: [] },
    { title: 'QA regression pass', status: TaskStatus.DONE, priority: 4, project: mobileAppLaunch, assignee: alice, dueDate: '2026-07-30', tags: [] },
  ];

  for (const def of taskDefs) {
    const task = taskRepo.create({
      title: def.title,
      status: def.status,
      priority: def.priority,
      project: def.project,
      assignee: def.assignee,
      dueDate: def.dueDate,
      tags: def.tags,
    });
    await taskRepo.save(task);
  }

  const taskCount = await taskRepo.count();
  const tagLinkCount: { count: string }[] = await AppDataSource.query('SELECT COUNT(*) FROM task_tags');

  console.log(`Seeded: 5 users, 3 projects, ${taskCount} tasks, 6 tags, ${tagLinkCount[0].count} task-tag links`);

  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
