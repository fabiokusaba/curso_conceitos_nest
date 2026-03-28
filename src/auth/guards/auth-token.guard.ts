/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import jwtConfig from '../config/jwt.config';
import type { ConfigType } from '@nestjs/config';
import { REQUEST_TOKEN_PAYLOAD_KEY } from '../constants/auth.constants';
import { InjectRepository } from '@nestjs/typeorm';
import { Pessoa } from 'src/pessoas/entities/pessoa.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AuthTokenGuard implements CanActivate {
  constructor(
    @InjectRepository(Pessoa)
    private readonly pessoaRepository: Repository<Pessoa>,
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Pegar a request
    const request: Request = context.switchToHttp().getRequest();
    // 2. Pegar o token
    const token = this.extractTokenFromHeader(request);
    // 3. Verificar o token
    if (!token) {
      throw new UnauthorizedException('Usuário não logado');
    }

    try {
      // 4. Pegar o payload do token
      const payload = await this.jwtService.verifyAsync(
        token,
        this.jwtConfiguration,
      );

      // 5. Verificar se a pessoa está ativa
      const pessoa = await this.pessoaRepository.findOneBy({
        id: payload.sub,
        active: true,
      });

      if (!pessoa) {
        throw new UnauthorizedException('Pessoa não autorizada');
      }

      // 6. Adicionando pessoa ao token
      payload['pessoa'] = pessoa;

      request[REQUEST_TOKEN_PAYLOAD_KEY] = payload;
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }

    return true;
  }

  extractTokenFromHeader(request: Request): string | undefined {
    // 1. Pegar o header de authorization
    const authorization = request.headers?.authorization;

    // 2. Verificar se foi passado algo
    if (!authorization || typeof authorization !== 'string') {
      return undefined;
    }

    // 3. Caso sim, retornar apenas o token
    return authorization.split(' ')[1];
  }
}
