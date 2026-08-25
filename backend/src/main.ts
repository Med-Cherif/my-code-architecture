import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { AppConfigService } from './config/config.service';
import { setupSwagger } from './swagger/swagger.setup';
import { ValidationBadRequestException } from './exceptions/common.exceptions';
import { handleBadRequestErrors } from './common/utils/errors.utils';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(AppConfigService);
  const logger = new Logger('Bootstrap');

  app.use(helmet());

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: configService.corsOrigins,
    credentials: true,
    optionsSuccessStatus: 200,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      stopAtFirstError: false,
      exceptionFactory: (errors) =>
        new ValidationBadRequestException(
          'Validation failed',
          handleBadRequestErrors(errors),
        ),
    }),
  );

  setupSwagger(app);

  await app.listen(configService.port);

  logger.log(`Listening on ${await app.getUrl()}`);
  logger.log(`Swagger:  ${await app.getUrl()}/docs`);
  logger.log(`Scalar:   ${await app.getUrl()}/reference`);
}

void bootstrap();
