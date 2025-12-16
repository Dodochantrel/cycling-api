import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ClassificationEntryDto {
  @ApiProperty()
  athleteId: string;

  @ApiPropertyOptional({ description: 'Temps total en secondes (pour GENERAL/YOUNG)' })
  totalTimeSeconds?: number | null;

  @ApiPropertyOptional({ description: 'Total de points (classement par points)' })
  totalPoints?: number | null;

  @ApiPropertyOptional({ description: 'Total de points montagne' })
  totalMountainPoints?: number | null;

  @ApiProperty({ description: 'Rang (1 = leader)' })
  rank: number;

  @ApiPropertyOptional({ description: 'Écart en secondes par rapport au leader' })
  gapSeconds?: number | null;

  @ApiPropertyOptional({ description: 'Écart en points par rapport au leader' })
  gapPoints?: number | null;
}