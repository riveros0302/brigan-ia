// src/chat/chat.module.ts
import { Module } from '@nestjs/common';
import { ConocimientoModule } from '../conocimiento/conocimiento.module';
import { HerramientasModule } from '../herramientas/herramientas.module';
import { LlmModule } from '../llm/llm.module';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

@Module({
  imports: [LlmModule, ConocimientoModule, HerramientasModule],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
