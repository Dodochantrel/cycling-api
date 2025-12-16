import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsPositive, IsUUID, Min } from 'class-validator';

export class CreateStageResultDto {
  @ApiProperty({ description: "Identifiant de l'athlète" })
  @IsUUID()
  athleteId: string;

  @ApiProperty({ description: "Temps écoulé sur l'étape en secondes" })
  @IsInt()
  @Min(0)
  elapsedTimeSeconds: number;

  @ApiPropertyOptional({ description: "Position d'arrivée sur l'étape (1 = vainqueur)" })
  @IsOptional()
  @IsInt()
  @IsPositive()
  position?: number;

  @ApiPropertyOptional({ description: 'Points pour le classement par points' })
  @IsOptional()
  @IsInt()
  @Min(0)
  points?: number;

  @ApiPropertyOptional({ description: 'Points pour le classement de la montagne' })
  @IsOptional()
  @IsInt()
  @Min(0)
  mountainPoints?: number;
}