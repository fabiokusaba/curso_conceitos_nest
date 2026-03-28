import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }

  solucionaExemplo(): string {
    return 'Exemplo usa o service';
  }
}

// No Nest um service é basicamente uma camada onde vamos colocar as regras de negócio da nossa aplicação.
// O decorator @Injectable indica para o Nest que essa classe é injetável, ou seja, ela vai participar do sistema de injeção de
// dependências.
// Essa classe pode conter métodos que fazem o que você quiser.
// Após a criação desta classe você precisa informar ao Nest dentro do @Module que você tem essa classe service e que ela faz parte
// do módulo. Você faz isso dentro de providers.
// E a partir desse momento você pode ir no controller e fazer a injeção de dependência através do construtor.
