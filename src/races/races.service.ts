import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Race } from './race';
import { PageQuery } from 'src/pagination/page-query';
import { PaginatedResponse } from 'src/pagination/paginated-response';
import { isValidUUID } from 'src/utils/check-valid-uuid';
import { CreateRaceDto } from './dto/create-race.dto';
import { UpdateRaceDto } from './dto/update-race.dto';
import { RaceDto, toRaceDto, toRaceDtoArray } from './dto/race.dto';

@Injectable()
export class RacesService {
  constructor(
    @InjectRepository(Race, 'postgresConnection')
    private readonly repo: Repository<Race>,
  ) {}

  async create(dto: CreateRaceDto): Promise<RaceDto> {
    const entity = this.repo.create({
      name: dto.name,
      startDate: dto.startDate,
      endDate: dto.endDate,
    });
    const saved = await this.repo.save(entity);
    return toRaceDto(saved);
  }

  async findAll(query: PageQuery): Promise<PaginatedResponse<RaceDto>> {
    const [data, total] = await this.repo.findAndCount({
      take: query.limit,
      skip: query.offset,
      order: { startDate: 'ASC', name: 'ASC' },
    });
    return new PaginatedResponse<RaceDto>(toRaceDtoArray(data), query, total);
  }

  async findOne(id: string): Promise<RaceDto> {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Race not found');
    return toRaceDto(entity);
  }

  async update(id: string, dto: UpdateRaceDto): Promise<RaceDto> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Race not found');
    if (dto.name !== undefined) entity.name = dto.name;
    if (dto.startDate !== undefined) entity.startDate = dto.startDate;
    if (dto.endDate !== undefined) entity.endDate = dto.endDate;
    const saved = await this.repo.save(entity);
    return toRaceDto(saved);
  }

  async remove(id: string): Promise<void> {
    const res = await this.repo.delete(id);
    if (res.affected === 0) throw new NotFoundException('Race not found');
  }
}
