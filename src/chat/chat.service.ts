// src/chat/chat.service.ts
import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';

@Injectable()
export class ChatService {
  constructor(private readonly llm: LlmService) {}

  async responder(mensaje: string): Promise<string> {
    return this.llm.responder(mensaje);
  }
}
