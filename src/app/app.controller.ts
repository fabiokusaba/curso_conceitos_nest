import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller('home') // /home
export class AppController {
  constructor(private readonly appService: AppService) {}

  // Método da solicitação que indica que você quer ler alguma coisa de dentro do servidor.
  @Get('hello') // /home/hello
  getHello(): string {
    return 'Qualquer coisa';
  }

  //@Get('exemplo')
  exemplo(): string {
    return this.appService.solucionaExemplo();
  }
}

// Na construção da URL temos que o seu início é composto pelo protocolo (http ou https), na sequência vem o domínio do servidor
// acompanhado da sua porta (quando necessário) e ao final temos o caminho (recurso) que estou tentando acessar. Quando informamos
// apenas a barra (/) significa que quero acessar a raiz do meu site o que fica configurado de forma implícita no Nest.
// Dentro do Nest posso informar o recurso aqui no @Controller quanto nos decorators que representam os verbos HTTP (@Get).
