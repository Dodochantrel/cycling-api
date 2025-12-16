import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stage } from './stage';
import { PageQuery } from 'src/pagination/page-query';
import { PaginatedResponse } from 'src/pagination/paginated-response';
import { isValidUUID } from 'src/utils/check-valid-uuid';
import { CreateStageDto } from 'src/stages/dto/create-stage.dto';
import { UpdateStageDto } from 'src/stages/dto/update-stage.dto';
import { StageDto, toStageDto, toStageDtoArray } from 'src/stages/dto/stage.dto';
import { StageResult } from './stage-result.entity';
import { Athlete } from 'src/athletes/athlete.entity';
import { CreateStageResultDto } from './dto/create-stage-result.dto';
import { StageResultDto, toStageResultDtoArray } from './dto/stage-result.dto';
import { UpdateStageResultDto } from './dto/update-stage-result.dto';

@Injectable()
export class StagesService {
  constructor(
    @InjectRepository(Stage, 'postgresConnection')
    private readonly repo: Repository<Stage>,
    @InjectRepository(StageResult, 'postgresConnection')
    private readonly resultRepo: Repository<StageResult>,
    @InjectRepository(Athlete, 'postgresConnection')
    private readonly athleteRepo: Repository<Athlete>,
  ) {}

  async create(dto: CreateStageDto): Promise<StageDto> {
    const entity = this.repo.create({
      startCity: dto.startCity,
      endCity: dto.endCity,
      distanceInKm: dto.distanceInKm,
      date: new Date(dto.date),
      race: { id: dto.raceId } as any,
    });
    const saved = await this.repo.save(entity);
    return toStageDto(saved);
  }

  async findAll(query: PageQuery): Promise<PaginatedResponse<StageDto>> {
    const [data, total] = await this.repo.findAndCount({
      take: query.limit,
      skip: query.offset,
      order: { date: 'ASC', startCity: 'ASC' },
    });
    return new PaginatedResponse<StageDto>(toStageDtoArray(data), query, total);
  }

  async findOne(id: string): Promise<StageDto> {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Stage not found');
    return toStageDto(entity);
  }

  async update(id: string, dto: UpdateStageDto): Promise<StageDto> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Stage not found');
    if (dto.startCity !== undefined) entity.startCity = dto.startCity;
    if (dto.endCity !== undefined) entity.endCity = dto.endCity;
    if (dto.distanceInKm !== undefined) entity.distanceInKm = dto.distanceInKm;
    if (dto.date !== undefined) entity.date = new Date(dto.date);
    const saved = await this.repo.save(entity);
    return toStageDto(saved);
  }

  async remove(id: string): Promise<void> {
    const res = await this.repo.delete(id);
    if (res.affected === 0) throw new NotFoundException('Stage not found');
  }

  // Résultats d'étape
  async addResult(stageId: string, dto: CreateStageResultDto): Promise<StageResultDto> {
    if (!isValidUUID(stageId) || !isValidUUID(dto.athleteId)) {
      throw new BadRequestException('Invalid UUID format');
    }
    const stage = await this.repo.findOne({ where: { id: stageId } });
    if (!stage) throw new NotFoundException('Stage not found');
    const athlete = await this.athleteRepo.findOne({ where: { id: dto.athleteId } });
    if (!athlete) throw new NotFoundException('Athlete not found');

    const existing = await this.resultRepo.findOne({ where: { stage: { id: stageId }, athlete: { id: dto.athleteId } } as any });
    if (existing) throw new BadRequestException('Result for athlete already exists on this stage');

    const entity = this.resultRepo.create({
      stage,
      athlete,
      elapsedTimeSeconds: dto.elapsedTimeSeconds,
      position: dto.position ?? null,
      points: dto.points ?? 0,
      mountainPoints: dto.mountainPoints ?? 0,
    });
    const saved = await this.resultRepo.save(entity);
    return {
      id: saved.id,
      stageId: saved.stageId,
      athleteId: saved.athleteId,
      elapsedTimeSeconds: saved.elapsedTimeSeconds,
      position: saved.position ?? null,
      points: saved.points,
      mountainPoints: saved.mountainPoints,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }

  async listResults(stageId: string): Promise<StageResultDto[]> {
    if (!isValidUUID(stageId)) throw new BadRequestException('Invalid UUID format');
    const stage = await this.repo.findOne({ where: { id: stageId } });
    if (!stage) throw new NotFoundException('Stage not found');

    const results = await this.resultRepo.find({ where: { stageId }, order: { elapsedTimeSeconds: 'ASC' } });
    return toStageResultDtoArray(results);
  }

  async updateResult(stageId: string, athleteId: string, dto: UpdateStageResultDto): Promise<StageResultDto> {
    if (!isValidUUID(stageId) || !isValidUUID(athleteId)) {
      throw new BadRequestException('Invalid UUID format');
    }
    const result = await this.resultRepo.findOne({ where: { stageId, athleteId } });
    if (!result) throw new NotFoundException('Stage result not found');

    if (dto.elapsedTimeSeconds !== undefined) result.elapsedTimeSeconds = dto.elapsedTimeSeconds;
    if (dto.position !== undefined) result.position = dto.position;
    if (dto.points !== undefined) result.points = dto.points;
    if (dto.mountainPoints !== undefined) result.mountainPoints = dto.mountainPoints;

    const saved = await this.resultRepo.save(result);
    return {
      id: saved.id,
      stageId: saved.stageId,
      athleteId: saved.athleteId,
      elapsedTimeSeconds: saved.elapsedTimeSeconds,
      position: saved.position ?? null,
      points: saved.points,
      mountainPoints: saved.mountainPoints,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }

  async removeResult(stageId: string, athleteId: string): Promise<void> {
    if (!isValidUUID(stageId) || !isValidUUID(athleteId)) {
      throw new BadRequestException('Invalid UUID format');
    }
    const res = await this.resultRepo.delete({ stageId, athleteId } as any);
    if (res.affected === 0) throw new NotFoundException('Stage result not found');
  }
}
