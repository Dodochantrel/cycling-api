import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Athlete } from './athlete.entity';
import { CreateAthleteDto } from './dto/create-athlete.dto';
import { PageQuery } from 'src/pagination/page-query';
import { UpdateAthleteDto } from './dto/update-athlete.dto';
import { PaginatedResponse } from 'src/pagination/paginated-response';
import { AthleteDto, toAthleteDto, toAthleteDtoArray } from './dto/athlete.dto';
import { isValidUUID } from 'src/utils/check-valid-uuid';

@Injectable()
export class AthletesService {
  constructor(
    @InjectRepository(Athlete, 'postgresConnection')
    private readonly repo: Repository<Athlete>,
  ) {}

  async create(dto: CreateAthleteDto): Promise<AthleteDto> {
    const entity = this.repo.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      dateOfBirth: new Date(dto.dateOfBirth),
    });
    const saved = await this.repo.save(entity);
    return toAthleteDto(saved);
  }

  async findAll(query: PageQuery): Promise<PaginatedResponse<AthleteDto>> {
    const [data, total] = await this.repo.findAndCount({
      take: query.limit,
      skip: query.offset,
      order: { lastName: 'ASC', firstName: 'ASC' },
    });
    return new PaginatedResponse<AthleteDto>(toAthleteDtoArray(data), query, total);
  }

  async findOne(id: string): Promise<AthleteDto> {
    // Check if it's a valid UUID could be done here
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Athlete not found');
    return toAthleteDto(entity);
  }

  async update(id: string, dto: UpdateAthleteDto): Promise<AthleteDto> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Athlete not found');
    if (dto.firstName !== undefined) entity.firstName = dto.firstName;
    if (dto.lastName !== undefined) entity.lastName = dto.lastName;
    if (dto.dateOfBirth !== undefined) entity.dateOfBirth = new Date(dto.dateOfBirth);
    const saved = await this.repo.save(entity);
    return toAthleteDto(saved);
  }

  async remove(id: string): Promise<void> {
    const res = await this.repo.delete(id);
    if (res.affected === 0) throw new NotFoundException('Athlete not found');
  }
}
