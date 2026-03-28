import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

// No express a gente tem um fluxo, então temos o nosso cliente que faz a requisição (navegador) e pede algo
// essa requisição chega no servidor e através de middlewares ele vai fazer alguma coisa, por exemplo: receber
// essa requisição, então vou ter um middleware que vai ter acesso a objetos como request (pedido do usuário),
// response
// Em resumo o middleware está bem mais próximo da conexão com o servidor, você tem acesso a request e response
// brutos aqui. A função 'next' passa para o próximo middleware
@Injectable()
export class SimpleMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log('SimpleMiddleware: Olá');
    const authorization = req.headers?.authorization;

    if (authorization) {
      req['user'] = {
        nome: 'Luiz',
        sobrenome: 'Otávio',
        role: 'admin',
      };
    }

    // É possível lançar exceções no middleware
    // if (!authorization) {
    //   throw new UnauthorizedException('Não autorizado');
    // }

    res.setHeader('CABECALHO', 'Do Middleware');

    // Terminando a cadeia de chamadas
    // return res.status(404).send({ message: 'Não encontrado' });

    // Vai chamar o próximo middleware ou o controller
    // Se utilizarmos a palavra 'return' aqui nada após será executado porque ele termina a execução da função
    next();

    // Executando algo após o próximo middleware ou controller
    console.log('SimpleMiddleware: Tchau');

    // Checando o status da conexão e fazendo algo
    res.on('finish', () => {
      console.log('SimpleMiddleware: Conexão finalizada');
    });
  }
}
