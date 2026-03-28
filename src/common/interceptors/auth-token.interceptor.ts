import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class AuthTokenInterceptor implements NestInterceptor {
  async intercept(context: ExecutionContext, next: CallHandler<any>) {
    const request = context.switchToHttp().getRequest(); // Obter a requisição
    const token = request.headers.authorization?.split(' ')[1]; // Obter o token

    // Checar a validade do token

    if (!token) {
      throw new UnauthorizedException('Usuário não autorizado');
    }

    return next.handle();
  }
}
