import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
  ) {
    const jwtSecret =
      configService.get<string>('JWT_SECRET') ||
      'MARS_DEV_SECRET_2026_CHANGE_THIS';

    console.log(
      'JWT verification secret loaded:',
      !!jwtSecret,
      'length:',
      jwtSecret.length,
    );

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: any) {
    console.log('JWT payload:', payload);

    return {
      userId: payload.sub,
      employeeCode: payload.employeeCode,
      role: payload.role,
    };
  }
}