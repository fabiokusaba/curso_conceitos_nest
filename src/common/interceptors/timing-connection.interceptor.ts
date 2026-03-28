import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { tap } from 'rxjs';

@Injectable()
export class TimingConnectionInterceptor implements NestInterceptor {
  async intercept(context: ExecutionContext, next: CallHandler<any>) {
    const startTime = Date.now();
    console.log(
      'TimingConnectionInterceptor executado ANTES da chamada do método',
    );
    await new Promise((resolve) => setTimeout(resolve, 10000)); // Atrasando a chamada do método (10 segundos)

    // Para fazermos ele executar denovo o mesmo interceptor (restante da chamada) utilizamos o 'pipe' e aqui dentro
    // posso utilizar algumas funções como logar coisas após a chamada do método quanto para modificar coisas
    // Para observar utilizamos a função 'tap', esta função também nos permite obter os dados (data) da resposta
    return next.handle().pipe(
      tap(() => {
        const finalTime = Date.now();
        const elapsedTime = finalTime - startTime;
        console.log(
          `TimingConnectionInterceptor levou ${elapsedTime}ms para executar`,
        );
      }),
    );
  }
}
