import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ClassificationType } from '../classification-type.enum';

export class GetClassificationQueryDto {
  @ApiPropertyOptional({ enum: ClassificationType, default: ClassificationType.GENERAL })
  @IsOptional()
  @IsEnum(ClassificationType)
  type?: ClassificationType = ClassificationType.GENERAL;
}
