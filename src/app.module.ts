import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { LlmModule } from './llm/llm.module';
import { ChatModule } from './chat/chat.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), LlmModule, ChatModule],
  controllers: [],
  providers: [AppService],
})
export class AppModule {}
