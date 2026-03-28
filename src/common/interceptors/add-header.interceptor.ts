import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

// Ordem de execução: Interceptor -> Pipe -> Método Controller -> Método Service
// O interceptor no Nestjs geralmente a gente vai criar utilizando 'injectable'
// Quando os nossos interceptors não participam do sistema de injeção de dependência do Nestjs eles vão funcionar sem o '@Injectable'
// Imagine: o que estou criando vou precisar do sistema de injeção de dependência do Nestjs? Vou precisar injetar alguma dependência?
// Ou o que estou criando precisa ser injetado como uma dependência? Se a resposta for sim, você vai precisar colocar o '@Injectable'
@Injectable()
export class AddHeaderInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext, // Informações sobre o contexto onde a sua requisição está sendo executada
    next: CallHandler<any>, // Os dados vão passando através de pipelines, então aqui podemos executar o próximo método
  ) {
    // Pegando o objeto de resposta através do contexto da requisição HTTP
    const response = context.switchToHttp().getResponse();

    response.setHeader('X-Custom-Header', 'O Valor do cabeçalho');

    return next.handle();
  }
}
