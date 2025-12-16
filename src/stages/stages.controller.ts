import { Controller, Get, Post, Param, Body, Query, Patch, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { StagesService } from './stages.service';
import { CreateStageDto } from './dto/create-stage.dto';
import { UpdateStageDto } from './dto/update-stage.dto';
import { PageQuery } from 'src/pagination/page-query';
import { PaginatedResponse } from 'src/pagination/paginated-response';
import { ApiPaginatedResponse } from 'src/pagination/reponse-paginated.decorator';
import { StageDto } from './dto/stage.dto';
import { CreateStageResultDto } from './dto/create-stage-result.dto';
import { StageResultDto } from './dto/stage-result.dto';
import { UpdateStageResultDto } from './dto/update-stage-result.dto';

@ApiTags('stages')
@Controller('stages')
export class StagesController {
  constructor(private readonly service: StagesService) {}

  @Post()
  @ApiOperation({ summary: 'Créer une étape' })
  @ApiBody({ type: CreateStageDto })
  @ApiResponse({ status: 201, description: 'Étape créée', type: StageDto })
  @ApiResponse({ status: 400, description: 'Requête invalide' })
  create(@Body() dto: CreateStageDto): Promise<StageDto> {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les étapes (paginé)' })
  @ApiQuery({ name: 'page', required: false, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, description: 'Taille de page' })
  @ApiPaginatedResponse(StageDto)
  findAll(@Query() query: PageQuery): Promise<PaginatedResponse<StageDto>> {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: "Obtenir une étape par ID" })
  @ApiParam({ name: 'id', description: "Identifiant de l'étape" })
  @ApiResponse({ status: 200, description: 'Étape trouvée', type: StageDto })
  @ApiResponse({ status: 404, description: 'Étape non trouvée' })
  findOne(@Param('id') id: string): Promise<StageDto> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: "Mettre à jour une étape" })
  @ApiParam({ name: 'id', description: "Identifiant de l'étape" })
  @ApiBody({ type: UpdateStageDto })
  @ApiResponse({ status: 200, description: 'Étape mise à jour', type: StageDto })
  @ApiResponse({ status: 404, description: 'Étape non trouvée' })
  update(@Param('id') id: string, @Body() dto: UpdateStageDto): Promise<StageDto> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: "Supprimer une étape" })
  @ApiParam({ name: 'id', description: "Identifiant de l'étape" })
  @ApiResponse({ status: 204, description: 'Étape supprimée' })
  @ApiResponse({ status: 404, description: 'Étape non trouvée' })
  remove(@Param('id') id: string): Promise<void> {
    return this.service.remove(id);
  }

  // Résultats d'étape
  @Post(':id/results')
  @ApiOperation({ summary: "Enregistrer le résultat d'un coureur sur une étape" })
  @ApiParam({ name: 'id', description: "Identifiant de l'étape" })
  @ApiBody({ type: CreateStageResultDto })
  @ApiResponse({ status: 201, description: 'Résultat créé', type: StageResultDto })
  addResult(@Param('id') stageId: string, @Body() dto: CreateStageResultDto): Promise<StageResultDto> {
    return this.service.addResult(stageId, dto);
  }

  @Get(':id/results')
  @ApiOperation({ summary: 'Classement de l’étape (par temps croissant)' })
  @ApiParam({ name: 'id', description: "Identifiant de l'étape" })
  @ApiResponse({ status: 200, description: 'Résultats de l’étape', type: [StageResultDto] })
  listResults(@Param('id') stageId: string): Promise<StageResultDto[]> {
    return this.service.listResults(stageId);
  }

  @Patch(':stageId/results/:athleteId')
  @ApiOperation({ summary: "Mettre à jour le résultat d'un coureur sur une étape" })
  @ApiParam({ name: 'stageId', description: "Identifiant de l'étape" })
  @ApiParam({ name: 'athleteId', description: "Identifiant de l'athlète" })
  @ApiBody({ type: UpdateStageResultDto })
  @ApiResponse({ status: 200, description: 'Résultat mis à jour', type: StageResultDto })
  updateResult(
    @Param('stageId') stageId: string,
    @Param('athleteId') athleteId: string,
    @Body() dto: UpdateStageResultDto,
  ): Promise<StageResultDto> {
    return this.service.updateResult(stageId, athleteId, dto);
  }

  @Delete(':stageId/results/:athleteId')
  @ApiOperation({ summary: "Supprimer le résultat d'un coureur sur une étape" })
  @ApiParam({ name: 'stageId', description: "Identifiant de l'étape" })
  @ApiParam({ name: 'athleteId', description: "Identifiant de l'athlète" })
  @ApiResponse({ status: 204, description: 'Résultat supprimé' })
  removeResult(
    @Param('stageId') stageId: string,
    @Param('athleteId') athleteId: string,
  ): Promise<void> {
    return this.service.removeResult(stageId, athleteId);
  }
}
