/* eslint-disable @typescript-eslint/require-await */
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { RecadosModule } from 'src/recados/recados.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PessoasModule } from 'src/pessoas/pessoas.module';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { AppService } from './app.service';
import globalConfig from 'src/global-config/global.config';
import { GlobalConfigModule } from 'src/global-config/global-config.module';
import { AuthModule } from '../auth/auth.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import * as path from 'path';

@Module({
  imports: [
    // ConfigModule.forRoot({
    //   // envFilePath: ['env/.env'],
    //   // ignoreEnvFile: true,
    //   validationSchema: Joi.object({
    //     DATABASE_TYPE: Joi.required(),
    //     DATABASE_HOST: Joi.required(),
    //     DATABASE_PORT: Joi.number().default(5432),
    //     DATABASE_USERNAME: Joi.required(),
    //     DATABASE_PASSWORD: Joi.required(),
    //     DATABASE_NAME: Joi.required(),
    //     DATABASE_AUTOLOADENTITIES: Joi.boolean().default(false),
    //     DATABASE_SYNCHRONIZE: Joi.boolean().default(true),
    //   }),
    // }),
    ConfigModule.forFeature(globalConfig),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(globalConfig)],
      inject: [globalConfig.KEY],
      useFactory: async (
        globalConfiguration: ConfigType<typeof globalConfig>,
      ) => {
        return {
          type: globalConfiguration.database.type,
          host: globalConfiguration.database.host,
          username: globalConfiguration.database.username,
          password: globalConfiguration.database.password,
          database: globalConfiguration.database.database,
          autoLoadEntities: globalConfiguration.database.autoLoadEntities,
          synchronize: globalConfiguration.database.synchronize,
        };
      },
    }),
    // TypeOrmModule.forRoot({
    //   type: process.env.DATABASE_TYPE as 'postgres',
    //   host: process.env.DATABASE_HOST,
    //   port: +process.env.DATABASE_PORT!,
    //   username: process.env.DATABASE_USERNAME,
    //   password: process.env.DATABASE_PASSWORD,
    //   database: process.env.DATABASE_NAME,
    //   autoLoadEntities: Boolean(process.env.DATABASE_AUTOLOADENTITIES), // Carrega entidades sem precisar especificá-las
    //   synchronize: Boolean(process.env.DATABASE_SYNCHRONIZE), // Sincroniza com o banco de dados. Não deve ser usado em produção
    // }),
    ServeStaticModule.forRoot({
      rootPath: path.resolve(__dirname, '..', '..', 'pictures'),
      serveRoot: '/pictures',
    }),
    RecadosModule,
    PessoasModule,
    GlobalConfigModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // {
    //   provide: APP_FILTER,
    //   useClass: ErrorExceptionFilter,
    // },
    // {
    //   provide: APP_GUARD,
    //   useClass: IsAdminGuard,
    // },
  ],
  exports: [],
})
export class AppModule {}
// export class AppModule implements NestModule {
//   configure(consumer: MiddlewareConsumer) {
//     // IMPORTANTE! A ordem dos middlewares importa!
//     consumer.apply(SimpleMiddleware).forRoutes({
//       path: '*',
//       method: RequestMethod.ALL,
//     });
//   }
// }

// Um módulo no Nest serve para organização de código, mas também para encapsular coisas como: imports (geralmente importação de
// outros módulos), controllers (quais controllers esse módulo está relacionado) e providers (quais providers esse módulo utiliza).
// Os controllers vão controlar as requests (requisição) e responses (resposta) das nossas rotas e os services vão ser utilizados
// para colocarmos a lógica de negócio da aplicação.
// Em providers colocamos dependências que vão ser injetadas.
// Também é possível exportar coisas quando importar esse módulo dentro de outro módulo.
