import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  REQUEST_TOKEN_PAYLOAD_KEY,
  ROUTE_POLICY_KEY,
} from '../constants/auth.constants';
import { RoutePolicies } from '../enum/route-policies.enum';
import { Pessoa } from 'src/pessoas/entities/pessoa.entity';

@Injectable()
export class RoutePolicyGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  // eslint-disable-next-line @typescript-eslint/require-await
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const routePolicyRequired = this.reflector.get<RoutePolicies | undefined>(
      ROUTE_POLICY_KEY,
      context.getHandler(),
    );

    // 1. Verificar políticas da rota
    if (!routePolicyRequired) {
      // Rota pública -> não precisamos de permissões
      return true;
    }

    // 2. Acesso ao request e ao payload do token
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const request = context.switchToHttp().getRequest();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const tokenPayload = request[REQUEST_TOKEN_PAYLOAD_KEY];

    // 3. Verificar se o usuário está logado
    if (!tokenPayload) {
      // Não estando logado lançamos uma exceção
      throw new UnauthorizedException(
        `Rota requer permissãoo ${routePolicyRequired}. Usuário não logado`,
      );
    }

    // 4. Extraindo a pessoa de dentro do token
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { pessoa }: { pessoa: Pessoa } = tokenPayload;

    // 5. Caso a pessoa não tenha a permissão não deixo ela prosseguir
    if (!pessoa.routePolicies.includes(routePolicyRequired)) {
      throw new UnauthorizedException(
        `Usuário não tem a permissão ${routePolicyRequired}`,
      );
    }

    return true;
  }
}
