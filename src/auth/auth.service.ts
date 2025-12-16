import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { ConfigService } from '@nestjs/config';
import { AuthTokensResponseDto } from './dto/auth-tokens.response.dto';
import { User } from 'src/users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(params: { email: string; password: string; firstName?: string; lastName?: string }): Promise<AuthTokensResponseDto> {
    const user = await this.usersService.create(params);
    const { accessToken, refreshToken } = await this.generateTokens(user.id, user.email, user.roles);
    await this.usersService.setRefreshToken(user.id, refreshToken);
    return { accessToken, refreshToken } as AuthTokensResponseDto;
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;
    const valid = await this.usersService.verifyPassword(password, user.password);
    if (!valid) return null;
    return user;
  }

  async login(email: string, password: string): Promise<AuthTokensResponseDto> {
    const user = await this.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const { accessToken, refreshToken } = await this.generateTokens(user.id, user.email, user.roles);
    await this.usersService.setRefreshToken(user.id, refreshToken);
    return { accessToken, refreshToken } as AuthTokensResponseDto;
  }

  async refresh(refreshToken: string): Promise<AuthTokensResponseDto> {
    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string; email: string }>(refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
      const isValid = await this.usersService.verifyRefreshToken(payload.sub, refreshToken);
      if (!isValid) throw new UnauthorizedException('Invalid refresh token');
      const user = await this.usersService.findById(payload.sub);
      if (!user) throw new NotFoundException('User not found');
      const { accessToken, refreshToken: newRefresh } = await this.generateTokens(payload.sub, payload.email, user.roles);
      await this.usersService.setRefreshToken(payload.sub, newRefresh);
      return { accessToken, refreshToken: newRefresh } as AuthTokensResponseDto;
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async generateTokens(sub: string, email: string, roles: string[]) {
    const accessToken = await this.signAccessToken(sub, email, roles);
    const refreshToken = await this.signRefreshToken(sub, email);
    return { accessToken, refreshToken };
  }

  private signAccessToken(sub: string, email: string, roles: string[]) {
    const expiresIn = this.config.getOrThrow('JWT_EXPIRES_IN') as unknown as any;
    return this.jwtService.signAsync(
      { sub, email, roles },
      {
        secret: this.config.getOrThrow<string>('JWT_SECRET'),
        expiresIn,
      },
    );
  }

  private signRefreshToken(sub: string, email: string) {
    const expiresIn = this.config.getOrThrow<string>('JWT_REFRESH_EXPIRES_IN') as unknown as any;
    return this.jwtService.signAsync(
      { sub, email },
      {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn,
      },
    );
  }
}
