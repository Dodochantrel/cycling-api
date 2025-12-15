import { IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAthleteDto {
  @ApiPropertyOptional({ description: "Prénom de l’athlète", maxLength: 100 })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  firstName?: string;

  @ApiPropertyOptional({ description: "Nom de famille de l’athlète", maxLength: 100 })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  lastName?: string;

  @ApiPropertyOptional({ description: 'Date de naissance au format ISO (YYYY-MM-DD)', type: String, format: 'date' })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;
}