import { ApiProperty } from '@nestjs/swagger';
import { Athlete } from '../athlete.entity';

export class AthleteDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty({ type: String, format: 'date-time' })
  dateOfBirth: string;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: string;
}

export function toAthleteDto(entity: Athlete): AthleteDto {
  return {
    id: entity.id,
    firstName: entity.firstName,
    lastName: entity.lastName,
    dateOfBirth: entity.dateOfBirth.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
    createdAt: entity.createdAt.toISOString(),
  };
}

export function toAthleteDtoArray(entities: Athlete[]): AthleteDto[] {
  return entities.map(toAthleteDto);
}