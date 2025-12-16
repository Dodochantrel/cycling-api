import { ApiProperty } from '@nestjs/swagger';

export class StageResultDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  stageId: string;

  @ApiProperty()
  athleteId: string;

  @ApiProperty({ description: "Temps écoulé sur l'étape en secondes" })
  elapsedTimeSeconds: number;

  @ApiProperty({ required: false })
  position?: number | null;

  @ApiProperty()
  points: number;

  @ApiProperty()
  mountainPoints: number;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}

export function toStageResultDto(entity: any): StageResultDto {
  return {
    id: entity.id,
    stageId: entity.stageId,
    athleteId: entity.athleteId,
    elapsedTimeSeconds: entity.elapsedTimeSeconds,
    position: entity.position ?? null,
    points: entity.points,
    mountainPoints: entity.mountainPoints,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}

export function toStageResultDtoArray(entities: any[]): StageResultDto[] {
  return entities.map(toStageResultDto);
}