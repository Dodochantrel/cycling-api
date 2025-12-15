import { Controller, Get, Post, Param, Body, Query, Patch, Delete } from '@nestjs/common';
import { AthletesService } from './athletes.service';
import { CreateAthleteDto } from './dto/create-athlete.dto';
import { Athlete } from './athlete.entity';
import { PageQuery } from 'src/pagination/page-query';
import { UpdateAthleteDto } from './dto/update-athlete.dto';
import { PaginatedResponse } from 'src/pagination/paginated-response';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { AthleteDto } from './dto/athlete.dto';
import { ApiPaginatedResponse } from 'src/pagination/reponse-paginated.decorator';

@ApiTags('athletes')
@Controller('athletes')
export class AthletesController {
  constructor(private readonly service: AthletesService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un athlète' })
  @ApiBody({ type: CreateAthleteDto })
  @ApiResponse({ status: 201, description: 'Athlète créé', type: AthleteDto })
  @ApiResponse({ status: 400, description: 'Requête invalide' })
  create(@Body() dto: CreateAthleteDto): Promise<AthleteDto> {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les athlètes (paginé)' })
  @ApiQuery({ name: 'page', required: false, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, description: 'Taille de page' })
  @ApiPaginatedResponse(AthleteDto)
  findAll(@Query() query: PageQuery): Promise<PaginatedResponse<AthleteDto>> {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtenir un athlète par ID' })
  @ApiParam({ name: 'id', description: "Identifiant de l'athlète" })
  @ApiResponse({ status: 200, description: 'Athlète trouvé', type: AthleteDto })
  @ApiResponse({ status: 404, description: 'Athlète non trouvé' })
  findOne(@Param('id') id: string): Promise<AthleteDto> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: "Mettre à jour un athlète" })
  @ApiParam({ name: 'id', description: "Identifiant de l'athlète" })
  @ApiBody({ type: UpdateAthleteDto })
  @ApiResponse({ status: 200, description: 'Athlète mis à jour', type: AthleteDto })
  @ApiResponse({ status: 404, description: 'Athlète non trouvé' })
  update(@Param('id') id: string, @Body() dto: UpdateAthleteDto): Promise<AthleteDto> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: "Supprimer un athlète" })
  @ApiParam({ name: 'id', description: "Identifiant de l'athlète" })
  @ApiResponse({ status: 204, description: 'Athlète supprimé' })
  @ApiResponse({ status: 404, description: 'Athlète non trouvé' })
  remove(@Param('id') id: string): Promise<void> {
    return this.service.remove(id);
  }
}
