import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Code Structure API')
    .setDescription(
      'Reference backend. Every successful response is { statusCode, message, data }, ' +
        'with paginated lists adding total / totalPages / currentPage / limit. ' +
        'Errors carry a machine-readable errorCode.',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
        name: 'Authorization',
        description: 'Paste the access token here',
      },
      'accessToken',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document);

  app.use(
    '/reference',
    apiReference({
      content: document,
      theme: 'bluePlanet',
    }),
  );
}
