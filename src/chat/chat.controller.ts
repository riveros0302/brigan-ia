// src/chat/chat.controller.ts
import { Body, Controller, Logger, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ChatService } from './chat.service';
import { MensajeDto } from './dto/mensaje.dto';

@Controller('chat')
export class ChatController {
  private readonly logger = new Logger(ChatController.name);

  constructor(private readonly chat: ChatService) {}

  /** Respuesta completa en JSON: { respuesta: "..." } */
  @Post()
  async enviar(@Body() dto: MensajeDto) {
    return { respuesta: await this.chat.responder(dto) };
  }

  /** Respuesta en texto plano, enviada por fragmentos mientras se genera. */
  @Post('stream')
  async stream(@Body() dto: MensajeDto, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    try {
      for await (const fragmento of this.chat.responderEnVivo(dto)) {
        res.write(fragmento);
      }
    } catch (error) {
      this.logger.error(error);
      res.write(
        '\n[Ups, hubo un problema. Intenta de nuevo o escríbenos por WhatsApp.]',
      );
    } finally {
      res.end();
    }
  }
}
