import { Module } from '@nestjs/common';
import { ConceitosManualController } from './conceitos-manual.controller';
import { ConceitosManualService } from './conceitos-manual.service';

@Module({
  controllers: [ConceitosManualController],
  providers: [ConceitosManualService],
})
export class ConceitosManualModule {}

// Um decorator no Nest que está em cima de determinada classe, método de classe, função ou parâmetro de função, ele pode ser
// usado para várias coisas e como o próprio nome diz ele decora essa classe, ou seja, muda o comportamento dessa classe fazendo
// ela ser algo a mais dentro da aplicação.
// Quando você criar um controller é preciso conferir se ele está sendo importado no Module.
