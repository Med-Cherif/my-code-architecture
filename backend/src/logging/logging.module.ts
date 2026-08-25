import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';

import { LoggerService } from './logging.service';
import { RequestLoggingMiddleware } from '../common/middlewares/request-logging.middleware';

@Global()
@Module({
  providers: [LoggerService],
  exports: [LoggerService],
})
export class LoggingModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggingMiddleware).forRoutes('*');
  }
}
