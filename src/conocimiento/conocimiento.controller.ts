// src/conocimiento/conocimiento.controller.ts
import {
  Controller,
  Headers,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SkipThrottle } from '@nestjs/throttler';
import { timingSafeEqual } from 'node:crypto';
import { ConocimientoService } from './conocimiento.service';

/**
 * Re-indexa el catálogo. Lo llama Cloud Scheduler una vez al día (módulo 11).
 * Protegido con un token secreto en la cabecera x-reindexar-token.
 */
@Controller('conocimiento')
@SkipThrottle()
export class ConocimientoController {
  constructor(
    private readonly conocimiento: ConocimientoService,
    private readonly config: ConfigService,
  ) {}

  @Post('reindexar')
  @HttpCode(200)
  async reindexar(@Headers('x-reindexar-token') token?: string) {
    const esperado = Buffer.from(
      this.config.getOrThrow<string>('REINDEXAR_TOKEN'),
    );
    const recibido = Buffer.from(token ?? '');
    if (
      recibido.length !== esperado.length ||
      !timingSafeEqual(recibido, esperado)
    ) {
      throw new UnauthorizedException();
    }
    return { indexados: await this.conocimiento.indexar() };
  }
}
