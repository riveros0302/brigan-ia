// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CatalogoModule } from './catalogo/catalogo.module';
import { ChatModule } from './chat/chat.module';
import { validarEntorno } from './config/entorno';
import { ConocimientoModule } from './conocimiento/conocimiento.module';
import { LlmModule } from './llm/llm.module';
import { SaludController } from './salud/salud.controller';
import { WidgetController } from './widget/widget.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validarEntorno }),
    // Máximo 10 peticiones por minuto por IP.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]),
    LlmModule,
    CatalogoModule,
    ConocimientoModule,
    ChatModule,
  ],
  controllers: [SaludController, WidgetController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
