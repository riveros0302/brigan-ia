// src/llm/llm.module.ts
import { Module } from '@nestjs/common';
import { LlmService } from './llm.service';

@Module({
  providers: [LlmService],
  exports: [LlmService], // sin esto, ChatService no puede recibirlo
})
export class LlmModule {}
