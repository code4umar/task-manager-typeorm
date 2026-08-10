import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Project } from './Project';
import { Task } from './Task';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text', unique: true })
  email!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  // One user owns many projects.
  @OneToMany(() => Project, (project) => project.owner)
  projects!: Project[];

  // One user may be assigned many tasks.
  @OneToMany(() => Task, (task) => task.assignee)
  tasks!: Task[];
}
