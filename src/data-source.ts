import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { User } from './entities/User';
import { Project } from './entities/Project';
import { Task } from './entities/Task';
import { Tag } from './entities/Tag';

dotenv.config();

// synchronize is OFF and stays off. Schema changes go through committed,
// reviewable migrations only — see src/migrations/.
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: false,
  logging: false,
  entities: [User, Project, Task, Tag],
  migrations: ['src/migrations/*.ts'],
});
