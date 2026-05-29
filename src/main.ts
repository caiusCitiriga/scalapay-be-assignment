import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { Config } from './core/config/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.enableCors({ origin: Config.GATEWAY_ALLOWED_REST_ORIGINS });

  if (Config.ENABLE_SWAGGER) {
    const config = new DocumentBuilder()
      .setTitle('ScalaPay BE Test')
      .addBearerAuth()
      .build();

    SwaggerModule.setup(
      'swagger',
      app,
      SwaggerModule.createDocument(app, config),
    );
  }

  await app
    .listen(Config.GATEWAY_PORT)
    .then(() =>
      Logger.verbose(`Server running on port: ${Config.GATEWAY_PORT}`),
    );
}

void bootstrap();
