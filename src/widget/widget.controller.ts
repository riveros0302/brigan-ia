// src/widget/widget.controller.ts
import { Controller, Get, Header, Res } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { join } from 'node:path';

/** Entrega widget/widget.js para que cualquier página lo cargue con <script>. */
@Controller()
@SkipThrottle()
export class WidgetController {
  @Get('widget.js')
  @Header('Content-Type', 'application/javascript; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=300')
  entregar(@Res() res: Response) {
    res.sendFile(join(process.cwd(), 'widget', 'widget.js'));
  }
}
