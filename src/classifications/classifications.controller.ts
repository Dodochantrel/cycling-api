import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ClassificationsService } from './classifications.service';
import { GetClassificationQueryDto } from './dto/get-classification-query.dto';
import { ClassificationEntryDto } from './dto/classification-entry.dto';
import { ClassificationType } from './classification-type.enum';

@ApiTags('classifications')
@Controller()
export class ClassificationsController {
  constructor(private readonly service: ClassificationsService) {}

  @Get('races/:raceId/classifications')
  @ApiOperation({ summary: 'Classement d\'une course' })
  @ApiParam({ name: 'raceId', description: 'Identifiant de la course' })
  @ApiQuery({ name: 'type', required: false, enum: ClassificationType, description: 'Type de classement', example: ClassificationType.GENERAL })
  @ApiResponse({ status: 200, type: [ClassificationEntryDto] })
  getRaceClassification(
    @Param('raceId') raceId: string,
    @Query() query: GetClassificationQueryDto,
  ): Promise<ClassificationEntryDto[]> {
    const type = query.type ?? ClassificationType.GENERAL;
    return this.service.getRaceClassification(raceId, type);
  }

  @Get('stages/:stageId/classifications')
  @ApiOperation({ summary: 'Classement d\'une étape' })
  @ApiParam({ name: 'stageId', description: "Identifiant de l'étape" })
  @ApiQuery({ name: 'type', required: false, enum: ClassificationType, description: 'Type de classement', example: ClassificationType.GENERAL })
  @ApiResponse({ status: 200, type: [ClassificationEntryDto] })
  getStageClassification(
    @Param('stageId') stageId: string,
    @Query() query: GetClassificationQueryDto,
  ): Promise<ClassificationEntryDto[]> {
    const type = query.type ?? ClassificationType.GENERAL;
    return this.service.getStageClassification(stageId, type);
  }
}
