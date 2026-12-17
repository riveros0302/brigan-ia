// src/main.ts
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // En Cloud Run las peticiones pasan por un proxy de Google: esto hace que
  // req.ip sea la IP real del cliente (la usa el límite de peticiones).
  app.set('trust proxy', true);

  // Cabeceras de seguridad. 'cross-origin' permite que brigan.cl cargue widget.js.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  // Solo estas páginas pueden llamar a la API desde el navegador.
  const origenes = app
    .get(ConfigService)
    .getOrThrow<string>('ORIGENES_PERMITIDOS');
  app.enableCors({
    origin: origenes.split(',').map((o) => o.trim()),
    methods: ['POST'],
  });

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
