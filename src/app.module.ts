import { Module } from '@nestjs/common';
import { AthletesController } from './athletes/athletes.controller';
import { AthletesService } from './athletes/athletes.service';
import { DatabaseModule } from './database/database.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Athlete } from './athletes/athlete.entity';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { UsersService } from './users/users.service';
import { User } from './users/user.entity';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './auth/jwt.strategy';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth/auth.guard';
import { RolesGuard } from './roles/roles.guard';
import { Stage } from './stages/stage';
import { Race } from './races/race';
import { RacesController } from './races/races.controller';
import { RacesService } from './races/races.service';
import { StagesService } from './stages/stages.service';
import { StagesController } from './stages/stages.controller';
import { StageResult } from './stages/stage-result.entity';
import { ClassificationsService } from './classifications/classifications.service';
import { ClassificationsController } from './classifications/classifications.controller';

@Module({
  imports: [
    ConfigModule.forRoot(),
    DatabaseModule,
    ConfigModule,
    PassportModule,
    TypeOrmModule.forFeature([Athlete, User, Stage, Race, StageResult], 'postgresConnection'),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const expiresIn = config.getOrThrow('JWT_EXPIRES_IN');
        return {
          secret: config.getOrThrow<string>('JWT_SECRET'),
          signOptions: { expiresIn },
        };
      },
    }),
  ],
  controllers: [AthletesController, AuthController, RacesController, StagesController, ClassificationsController],
  providers: [
    AthletesService,
    AuthService,
    UsersService,
    JwtStrategy,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    RacesService,
    StagesService,
    ClassificationsService,
  ],
})
export class AppModule {}
