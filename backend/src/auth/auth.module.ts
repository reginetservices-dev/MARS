import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt/jwt';
import { JwtAuthGuard } from './guards/jwt-auth/jwt-auth.guard';
import { PermissionGuard } from './guards/permission.guard';

import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    PassportModule,

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => {
        const secret =
          configService.get<string>('JWT_SECRET') ||
          'MARS_DEV_SECRET_2026_CHANGE_THIS';

        console.log(
          'JWT signing secret loaded:',
          !!secret,
          'length:',
          secret.length,
        );

        return {
          secret,
          signOptions: {
            expiresIn: '8h',
          },
        };
      },
    }),
  ],

  controllers: [AuthController],

  providers: [
    AuthService,
    JwtStrategy,
    JwtAuthGuard,
    PermissionGuard,
  ],

  exports: [
    JwtModule,
    PassportModule,
    JwtAuthGuard,
    PermissionGuard,
  ],
})
export class AuthModule {}