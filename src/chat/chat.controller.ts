import { Body, Controller, Post } from '@nestjs/common';
import { ChatService } from './chat.service';
import { MensajeDto } from './dto/mensaje.dto';

// src/chat/chat.controller.ts
@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Post()
  async enviar(@Body() dto: MensajeDto) {
    return { respuesta: await this.chat.responder(dto.mensaje) };
  }
}
