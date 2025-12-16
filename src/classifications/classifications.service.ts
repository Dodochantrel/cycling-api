import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ClassificationType } from './classification-type.enum';
import { StageResult } from 'src/stages/stage-result.entity';
import { Stage } from 'src/stages/stage';
import { Race } from 'src/races/race';
import { Athlete } from 'src/athletes/athlete.entity';

export interface ClassificationEntryDto {
  athleteId: string;
  totalTimeSeconds: number | null;
  totalPoints: number | null;
  totalMountainPoints: number | null;
  rank: number;
  gapSeconds?: number | null;
  gapPoints?: number | null; 
}

@Injectable()
export class ClassificationsService {
  private readonly YOUNG_MAX_AGE = 25;

  constructor(
    @InjectRepository(StageResult, 'postgresConnection')
    private readonly resultRepo: Repository<StageResult>,
    @InjectRepository(Stage, 'postgresConnection')
    private readonly stageRepo: Repository<Stage>,
    @InjectRepository(Race, 'postgresConnection')
    private readonly raceRepo: Repository<Race>,
    @InjectRepository(Athlete, 'postgresConnection')
    private readonly athleteRepo: Repository<Athlete>,
  ) {}

  // Classement global par course
  async getRaceClassification(raceId: string, type: ClassificationType): Promise<ClassificationEntryDto[]> {
    const race = await this.raceRepo.findOne({ where: { id: raceId } });
    if (!race) throw new NotFoundException('Race not found');

    const qb = this.resultRepo
      .createQueryBuilder('race')
      .innerJoin(Stage, 'stage', 'stage.id = race.stageId')
      .where('stage.raceId = :raceId', { raceId });

    if (type === ClassificationType.GENERAL || type === ClassificationType.YOUNG) {
      qb.select('race.athleteId', 'athleteId')
        .addSelect('SUM(race.elapsedTimeSeconds)', 'totalTimeSeconds')
        .groupBy('race.athleteId')
        .orderBy('totalTimeSeconds', 'ASC');
      const rows = await qb.getRawMany<{ athleteId: string; totalTimeSeconds: string }>();
      // Charge les athlètes pour filtrer YOUNG et calculer l'âge
      const athleteIds = rows.map((r) => r.athleteId);
      const athletes = athleteIds.length
        ? await this.athleteRepo.findBy({ id: In(athleteIds) })
        : [];
      const byId = new Map(athletes.map((a) => [a.id, a]));
      let entries = rows
        .map((r) => ({ athleteId: r.athleteId, totalTimeSeconds: Number(r.totalTimeSeconds) }))
        .filter((e) => {
          if (type !== ClassificationType.YOUNG) return true;
          const a = byId.get(e.athleteId);
          if (!a) return false;
          const age = this.ageAtDate(a.dateOfBirth, new Date(race.startDate));
          return age <= this.YOUNG_MAX_AGE;
        })
        .sort((a, b) => a.totalTimeSeconds - b.totalTimeSeconds);

      const leader = entries[0]?.totalTimeSeconds ?? null;
      return entries.map((entry, index) => ({
        athleteId: entry.athleteId,
        totalTimeSeconds: entry.totalTimeSeconds,
        totalPoints: null,
        totalMountainPoints: null,
        rank: index + 1,
        gapSeconds: leader != null ? entry.totalTimeSeconds - leader : null,
        gapPoints: null,
      }));
    }

    if (type === ClassificationType.POINTS) {
      qb.select('race.athleteId', 'athleteId')
        .addSelect('SUM(r.points)', 'totalPoints')
        .groupBy('race.athleteId')
        .orderBy('totalPoints', 'DESC');
      const rows = await qb.getRawMany<{ athleteId: string; totalPoints: string }>();
      const leader = rows[0] ? Number(rows[0].totalPoints) : null;
      return rows.map((r, idx) => ({
        athleteId: r.athleteId,
        totalTimeSeconds: null,
        totalPoints: Number(r.totalPoints),
        totalMountainPoints: null,
        rank: idx + 1,
        gapSeconds: null,
        gapPoints: leader != null ? leader - Number(r.totalPoints) : null,
      }));
    }

    // MOUNTAIN
    qb.select('r.athleteId', 'athleteId')
      .addSelect('SUM(r.mountainPoints)', 'totalMountainPoints')
      .groupBy('r.athleteId')
      .orderBy('totalMountainPoints', 'DESC');
    const rows = await qb.getRawMany<{ athleteId: string; totalMountainPoints: string }>();
    const leader = rows[0] ? Number(rows[0].totalMountainPoints) : null;
    return rows.map((r, idx) => ({
      athleteId: r.athleteId,
      totalTimeSeconds: null,
      totalPoints: null,
      totalMountainPoints: Number(r.totalMountainPoints),
      rank: idx + 1,
      gapSeconds: null,
      gapPoints: leader != null ? leader - Number(r.totalMountainPoints) : null,
    }));
  }

  // Classement par étape
  async getStageClassification(stageId: string, type: ClassificationType): Promise<ClassificationEntryDto[]> {
    const stage = await this.stageRepo.findOne({ where: { id: stageId } });
    if (!stage) throw new NotFoundException('Stage not found');

    // Charge résultats + athlètes pour YOUNG
    const results = await this.resultRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.athlete', 'a')
      .where('r.stageId = :stageId', { stageId })
      .getMany();

    let filtered = results;
    if (type === ClassificationType.YOUNG) {
      filtered = results.filter((r) => {
        const a = (r as any).athlete as Athlete | undefined;
        if (!a) return false;
        const age = this.ageAtDate(a.dateOfBirth, stage.date);
        return age <= this.YOUNG_MAX_AGE;
      });
    }

    if (type === ClassificationType.POINTS) {
      const sorted = [...filtered].sort((a, b) => b.points - a.points || a.elapsedTimeSeconds - b.elapsedTimeSeconds);
      const leader = sorted[0]?.points ?? null;
      return sorted.map((r, i) => ({
        athleteId: r.athleteId,
        totalTimeSeconds: null,
        totalPoints: r.points,
        totalMountainPoints: null,
        rank: i + 1,
        gapSeconds: null,
        gapPoints: leader != null ? leader - r.points : null,
      }));
    }

    if (type === ClassificationType.MOUNTAIN) {
      const sorted = [...filtered].sort((a, b) => b.mountainPoints - a.mountainPoints || a.elapsedTimeSeconds - b.elapsedTimeSeconds);
      const leader = sorted[0]?.mountainPoints ?? null;
      return sorted.map((r, i) => ({
        athleteId: r.athleteId,
        totalTimeSeconds: null,
        totalPoints: null,
        totalMountainPoints: r.mountainPoints,
        rank: i + 1,
        gapSeconds: null,
        gapPoints: leader != null ? leader - r.mountainPoints : null,
      }));
    }

    // GENERAL et YOUNG => par temps croissant
    const sorted = [...filtered].sort((a, b) => a.elapsedTimeSeconds - b.elapsedTimeSeconds);
    const leader = sorted[0]?.elapsedTimeSeconds ?? null;
    return sorted.map((r, i) => ({
      athleteId: r.athleteId,
      totalTimeSeconds: r.elapsedTimeSeconds,
      totalPoints: null,
      totalMountainPoints: null,
      rank: i + 1,
      gapSeconds: leader != null ? r.elapsedTimeSeconds - leader : null,
      gapPoints: null,
    }));
  }

  private ageAtDate(birthDate: Date, at: Date | string): number {
    const d = new Date(at);
    const b = new Date(birthDate);
    let age = d.getUTCFullYear() - b.getUTCFullYear();
    const m = d.getUTCMonth() - b.getUTCMonth();
    if (m < 0 || (m === 0 && d.getUTCDate() < b.getUTCDate())) age--;
    return age;
  }
}
