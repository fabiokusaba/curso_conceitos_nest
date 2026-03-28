import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';

// Tem a tarefa de permitir ou não permitir acesso a determinada rota, podendo ser utilizado em sistemas de autenticação
// sistemas de permissões, por exemplo: usuário precisa ser 'admin' para acessar determinada rota
@Injectable()
export class IsAdminGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const role = request['user']?.role;

    // if (role === 'admin') {
    //   return true; // Permite o acesso a rota
    // }
    // return false; // Bloqueia o acesso a rota

    // Simplificando a checagem
    return role === 'admin';
  }
}
