
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
    imports: [
      ConfigModule,
      TypeOrmModule.forRootAsync({
        imports: [ConfigModule],
        name: 'postgresConnection',
        useFactory: (configService: ConfigService) => ({
          type: 'postgres',
          port: configService.getOrThrow<number>('DB_PORT', 5432),
          host: configService.getOrThrow<string>('DB_HOST'),
          database: configService.getOrThrow<string>('DB_NAME'),
          username: configService.getOrThrow<string>('DB_USER'),
          password: configService.getOrThrow<string>('DB_PASSWORD'),
          applicationName: 'chrono-api',
          synchronize: true,
          maxQueryExecutionTime: 1000,
          logging: ['error', 'warn' /*, 'query',*/],
          autoLoadEntities: true,
          migrationsRun: true,
        }),
        inject: [ConfigService],
      }),
    ],
    exports: [TypeOrmModule],
  })
  export class DatabaseModule {}
  