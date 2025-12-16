import { ApiProperty } from '@nestjs/swagger';
import { Stage } from '../stage';

export class StageDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  startCity: string;

  @ApiProperty()
  endCity: string;

  @ApiProperty()
  distanceInKm: number;

  @ApiProperty({ type: String, format: 'date-time' })
  date: Date;

  @ApiProperty({ description: 'Identifiant de la course parente' })
  raceId: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}

export function toStageDto(entity: Stage): StageDto {
  return {
    id: entity.id,
    startCity: entity.startCity,
    endCity: entity.endCity,
    distanceInKm: entity.distanceInKm,
    date: entity.date,
    raceId: entity.raceId,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}

export function toStageDtoArray(entities: Stage[]): StageDto[] {
  return entities.map(toStageDto);
}
