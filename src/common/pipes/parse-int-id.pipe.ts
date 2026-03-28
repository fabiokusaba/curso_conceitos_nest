import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class ParseIntIdPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    // Se o metadata não for do tipo 'param' e o data não for 'id' vou retornar o valor original
    if (metadata.type !== 'param' || metadata.data !== 'id') {
      return value;
    }

    // Quando tiver o tipo 'param' e o data 'id' vou fazer o parser do valor
    const parsedValue = Number(value);

    // Se o valor convertido não for um número válido vamos lançar um erro
    if (isNaN(parsedValue)) {
      throw new BadRequestException(
        'ParseIntIdPipe espera uma string numérica',
      );
    }

    // Se o valor for menor que zero lançamos um erro
    if (parsedValue < 0) {
      throw new BadRequestException(
        'ParseIntIdPipe espera um número maior que zero',
      );
    }

    return parsedValue;
  }
}
