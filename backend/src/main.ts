import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

app.enableCors({
  origin: 'http://localhost:8443',
  credentials: true,
});


  // Temporary request logger
  app.use((req, res, next) => {
    console.log(
      `➡️ ${req.method} ${req.url} | Authorization: ${
        req.headers.authorization ? 'YES' : 'NO'
      }`,
    );
    next();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app.listen(3000);

  console.log('🚀 MARS Backend running on http://localhost:3000');
}

bootstrap();