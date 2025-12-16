import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn, JoinColumn } from 'typeorm';
import { Stage } from './stage';
import { Athlete } from 'src/athletes/athlete.entity';

@Entity()
@Unique(['stageId', 'athleteId'])
export class StageResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  stageId: string;

  @ManyToOne(() => Stage, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stageId' })
  stage: Stage;

  @Column('uuid')
  athleteId: string;

  @ManyToOne(() => Athlete, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'athleteId' })
  athlete: Athlete;

  @Column('int')
  elapsedTimeSeconds: number;

  @Column('int', { nullable: true })
  position?: number | null;

  @Column('int', { default: 0 })
  points: number;

  @Column('int', { default: 0 })
  mountainPoints: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP(6)' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP(6)', onUpdate: 'CURRENT_TIMESTAMP(6)' })
  updatedAt: Date;
}