import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(
    err: any,
    user: any,
    info: any,
    context: ExecutionContext,
  ) {
    console.log('🔍 JWT GUARD');
    console.log('Error:', err);
    console.log('User:', user);
    console.log('Info:', info);

    if (err || !user) {
      console.log('❌ JWT authentication failed');
    } else {
      console.log('✅ JWT authentication passed');
    }

    return super.handleRequest(err, user, info, context);
  }
}