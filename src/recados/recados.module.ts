import { forwardRef, Module } from '@nestjs/common';
import { RecadosController } from './recados.controller';
import { RecadosService } from './recados.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Recado } from './entities/recado.entity';
import { PessoasModule } from '../pessoas/pessoas.module';
import { RegexFactory } from 'src/common/regex/regex.factory';
import {
  ONLY_LOWERCASE_LETTERS_REGEX,
  REMOVE_SPACES_REGEX,
} from './recados.constant';
import { MyDynamicModule } from 'src/my-dynamic/my-dynamic.module';
import { EmailModule } from 'src/email/email.module';

// Dependência circular ocorre quando um módulo importa outro módulo e esse outro módulo também importa esse
// primeiro módulo, para resolver isso podemos utilizar uma função do Nestjs chamada 'fowardRef' em ambos os
// módulos, assim garantimos que ele resolva todas as dependências antes de importar
@Module({
  imports: [
    TypeOrmModule.forFeature([Recado]),
    forwardRef(() => PessoasModule),
    EmailModule,
    MyDynamicModule.register({
      apiKey: 'Aqui vem a API KEY',
      apiUrl: 'http://api-url.com',
    }),
  ],
  controllers: [RecadosController],
  // Qualquer service/provider que você utiliza no sistema de injeção de dependência do Nestjs você vai ter um escopo
  // aqui e ele já vem configurado por padrão pra você
  // O 'Scope.DEFAULT' significa que o provider em questão é um singleton, ou seja, quando uma classe foi instanciada
  // na aplicação toda vez que você precisar reutilizar essa classe você vai estar reutilizando sempre a mesma instância
  // daquela classe
  // O 'Scope.REQUEST' significa que o provider em questão é instanciado a cada requisição
  // O 'Scope.TRANSIENT' você vai ter uma instância do provider para cada classe que injetar este provider
  providers: [
    RecadosService,
    RegexFactory,
    // {
    //   provide: SERVER_NAME, // Token
    //   useValue: 'My name is NestJS', // Valor a ser usado
    // },
    // {
    //   provide: ONLY_LOWERCASE_LETTERS_REGEX,
    //   useClass: OnlyLowerCaseLetters,
    // },
    {
      provide: REMOVE_SPACES_REGEX, // Token
      useFactory: (regexFactory: RegexFactory) => {
        // Meu código/lógica
        return regexFactory.create('RemoveSpacesRegex');
      }, // Factory
      inject: [RegexFactory], // O que estou injetando na factory na ordem
    },
    {
      provide: ONLY_LOWERCASE_LETTERS_REGEX,
      useFactory: async (regexFactory: RegexFactory) => {
        // Espera alguma coisa acontecer
        await new Promise((resolve) => setTimeout(resolve, 3000));
        return regexFactory.create('OnlyLowercaseLettersRegex');
      },
      inject: [RegexFactory],
    },
  ],
})
export class RecadosModule {}
