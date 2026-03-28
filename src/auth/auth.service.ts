import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { Repository } from 'typeorm';
import { Pessoa } from 'src/pessoas/entities/pessoa.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { HashingService } from './hashing/hashing.service';
import jwtConfig from './config/jwt.config';
import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Pessoa)
    private readonly pessoaRepository: Repository<Pessoa>,
    private readonly hashingService: HashingService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    // 1. Verificar se a pessoa existe
    const pessoa = await this.pessoaRepository.findOneBy({
      email: loginDto.email,
      active: true,
    });

    // 2. Pessoa não existe -> lançar error
    if (!pessoa) {
      throw new NotFoundException('Pessoa não encontrada ou não autorizada');
    }

    // 3. Encontrou pessoa -> checar senha
    const passwordIsValid = await this.hashingService.compare(
      loginDto.password,
      pessoa.passwordHash,
    );

    // 4. Senha inválida -> lançar error
    if (!passwordIsValid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    return this.createTokens(pessoa);
  }

  private async createTokens(pessoa: Pessoa) {
    // 5. Criar token e entregar ao usuário na resposta
    const accessTokenPromise = this.signJwtAsync<Partial<Pessoa>>(
      pessoa.id,
      this.jwtConfiguration.ttl,
      { email: pessoa.email },
    );

    // 6. Criar o refresh token
    const refreshTokenPromise = this.signJwtAsync(
      pessoa.id,
      this.jwtConfiguration.jwtRefreshTtl,
    );

    const [accessToken, refreshToken] = await Promise.all([
      accessTokenPromise,
      refreshTokenPromise,
    ]);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  private async signJwtAsync<T>(sub: number, expiresIn: number, payload?: T) {
    return await this.jwtService.signAsync(
      {
        sub,
        ...payload,
      },
      {
        audience: this.jwtConfiguration.audience,
        issuer: this.jwtConfiguration.issuer,
        secret: this.jwtConfiguration.secret,
        expiresIn,
      },
    );
  }

  async refreshTokens(refreshTokenDto: RefreshTokenDto) {
    try {
      // 1. Verificar o token
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const { sub } = await this.jwtService.verifyAsync(
        refreshTokenDto.refreshToken,
        this.jwtConfiguration,
      );

      // 2. Verificar usuário
      const pessoa = await this.pessoaRepository.findOneBy({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        id: sub,
        active: true,
      });

      if (!pessoa) {
        throw new NotFoundException('Pessoa não encontrada ou não autorizada');
      }

      return await this.createTokens(pessoa);
    } catch (error) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      throw new UnauthorizedException(error.message);
    }
  }
}
