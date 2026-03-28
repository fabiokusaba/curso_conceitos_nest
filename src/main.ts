/* eslint-disable @typescript-eslint/no-floating-promises */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ValidationPipe } from '@nestjs/common';
import { ParseIntIdPipe } from './common/pipes/parse-int-id.pipe';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove chaves que não estão no DTO
      forbidNonWhitelisted: true, // Levantar erro quando a chave não existir
      transform: false, // Tenta transformar os tipos de dados de parâmetros e dtos, como contras gera degradação de performance
    }),
    new ParseIntIdPipe(),
  );

  // app.useGlobalFilters(new MyExceptionFilter());

  // app.useGlobalGuards(new IsAdminGuard());

  const documentBuilderConfig = new DocumentBuilder()
    .setTitle('Recados API')
    .setDescription('Envie recados para seus amigos e familiares')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, documentBuilderConfig);

  SwaggerModule.setup('/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

// Arquivo responsável por criar sua aplicação Nest e iniciar a aplicação escutando na porta selecionada.
// AppModule é o módulo raiz da aplicação e responsável por importar todos os outros módulos.
