import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsPositive, IsString, IsUUID } from 'class-validator';

export class CreateStageDto {
  @ApiProperty()
  @IsString()
  startCity: string;

  @ApiProperty()
  @IsString()
  endCity: string;

  @ApiProperty()
  @IsInt()
  @IsPositive()
  distanceInKm: number;

  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  date: string;

  @ApiProperty({ description: 'Identifiant de la course parente' })
  @IsUUID()
  raceId: string;
}
