import { Controller, Get, Post, Param, Body, Query, Patch, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { RacesService } from './races.service';
import { CreateRaceDto } from './dto/create-race.dto';
import { PageQuery } from 'src/pagination/page-query';
import { PaginatedResponse } from 'src/pagination/paginated-response';
import { ApiPaginatedResponse } from 'src/pagination/reponse-paginated.decorator';
import { RaceDto } from './dto/race.dto';
import { UpdateRaceDto } from './dto/update-race.dto';

@ApiTags('races')
@Controller('races')
export class RacesController {
  constructor(private readonly service: RacesService) {}

  @Post()
  @ApiOperation({ summary: 'Créer une course' })
  @ApiBody({ type: CreateRaceDto })
  @ApiResponse({ status: 201, description: 'Course créée', type: RaceDto })
  @ApiResponse({ status: 400, description: 'Requête invalide' })
  create(@Body() dto: CreateRaceDto): Promise<RaceDto> {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les courses (paginé)' })
  @ApiQuery({ name: 'page', required: false, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, description: 'Taille de page' })
  @ApiPaginatedResponse(RaceDto)
  findAll(@Query() query: PageQuery): Promise<PaginatedResponse<RaceDto>> {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtenir une course par ID' })
  @ApiParam({ name: 'id', description: "Identifiant de la course" })
  @ApiResponse({ status: 200, description: 'Course trouvée', type: RaceDto })
  @ApiResponse({ status: 404, description: 'Course non trouvée' })
  findOne(@Param('id') id: string): Promise<RaceDto> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour une course' })
  @ApiParam({ name: 'id', description: "Identifiant de la course" })
  @ApiBody({ type: UpdateRaceDto })
  @ApiResponse({ status: 200, description: 'Course mise à jour', type: RaceDto })
  @ApiResponse({ status: 404, description: 'Course non trouvée' })
  update(@Param('id') id: string, @Body() dto: UpdateRaceDto): Promise<RaceDto> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer une course' })
  @ApiParam({ name: 'id', description: "Identifiant de la course" })
  @ApiResponse({ status: 204, description: 'Course supprimée' })
  @ApiResponse({ status: 404, description: 'Course non trouvée' })
  remove(@Param('id') id: string): Promise<void> {
    return this.service.remove(id);
  }
}
