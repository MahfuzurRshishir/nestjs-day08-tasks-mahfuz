import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as helmet from 'helmet';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {

  const app = await NestFactory.create(AppModule);

  // Set global prefix first!
  app.setGlobalPrefix(process.env.PREFIX ?? ''); 

  const config = new DocumentBuilder()
    .setTitle('Expense Management API')
    .setDescription('API documentation for Expense Management')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  app.use(helmet.default());
  app.setGlobalPrefix(process.env.PREFIX ?? '');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(process.env.PORT ? Number(process.env.PORT) : 3000);
  console.log(`Server started on port ${process.env.PORT ?? 3000}`);
}
bootstrap();
