import { ApiProperty } from '@nestjs/swagger';
import { Race } from '../race';

export class RaceDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: String, format: 'date' })
  startDate: string;

  @ApiProperty({ type: String, format: 'date' })
  endDate: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}

export function toRaceDto(entity: Race): RaceDto {
  return {
    id: entity.id,
    name: entity.name,
    startDate: entity.startDate,
    endDate: entity.endDate,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}

export function toRaceDtoArray(entities: Race[]): RaceDto[] {
  return entities.map(toRaceDto);
}
