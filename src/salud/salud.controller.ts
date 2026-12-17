// src/salud/salud.controller.ts
import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';

/** Para saber si el servicio está vivo (lo usa Cloud Run y tú). */
@Controller('salud')
@SkipThrottle()
export class SaludController {
  @Get()
  revisar() {
    return { ok: true };
  }
}
