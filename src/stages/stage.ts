import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  RelationId,
} from 'typeorm';
import { Race } from 'src/races/race';

@Entity()
export class Stage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  startCity: string;

  @Column()
  endCity: string;

  @Column('int')
  distanceInKm: number;

  @Column()
  date: Date;

  // Relation vers la course
  @ManyToOne(() => Race, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'raceId' })
  race: Race;

  // Id de la course (dérivé de la relation)
  @RelationId((stage: Stage) => stage.race)
  raceId: string;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)',
  })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)',
    onUpdate: 'CURRENT_TIMESTAMP(6)',
  })
  updatedAt: Date;
}
