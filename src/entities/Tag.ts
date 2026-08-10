import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { Task } from './Task';

@Entity('tags')
export class Tag {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'text', unique: true })
  name!: string;

  // Inverse side of the many-to-many; Task owns the join table.
  @ManyToMany(() => Task, (task) => task.tags)
  tasks!: Task[];
}
