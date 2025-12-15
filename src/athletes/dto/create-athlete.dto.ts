import { IsDateString, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAthleteDto {
  @ApiProperty({ description: 'Prénom de l’athlète', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName: string;

  @ApiProperty({ description: 'Nom de famille de l’athlète', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lastName: string;

  @ApiProperty({ description: 'Date de naissance au format ISO (YYYY-MM-DD)', type: String, format: 'date' })
  @IsDateString()
  dateOfBirth: string; // ISO date string
}