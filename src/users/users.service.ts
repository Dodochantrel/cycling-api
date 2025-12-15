import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User, 'postgresConnection')
    private readonly repo: Repository<User>,
  ) {}

  async create(params: { email: string; password: string; firstName?: string; lastName?: string }): Promise<User> {
    const existing = await this.repo.findOne({ where: { email: params.email } });
    if (existing) throw new ConflictException('Email already in use');
    const passwordHash = await bcrypt.hash(params.password, 10);
    const user = this.repo.create({
      email: params.email,
      password: passwordHash,
      firstName: params.firstName,
      lastName: params.lastName,
    });
    return this.repo.save(user);
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  async verifyPassword(plain: string, hash: string) {
    return bcrypt.compare(plain, hash);
  }

  async setRefreshToken(userId: string, refreshToken: string) {
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await this.repo.update({ id: userId }, { refreshTokenHash });
  }

  async removeRefreshToken(userId: string) {
    await this.repo.update({ id: userId }, { refreshTokenHash: null });
  }

  async verifyRefreshToken(userId: string, refreshToken: string) {
    const user = await this.findById(userId);
    if (!user || !user.refreshTokenHash) return false;
    return bcrypt.compare(refreshToken, user.refreshTokenHash);
  }
}
