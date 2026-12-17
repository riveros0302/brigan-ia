// src/conocimiento/conocimiento.module.ts
import { Module } from '@nestjs/common';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { LlmModule } from '../llm/llm.module';
import { ConocimientoController } from './conocimiento.controller';
import { ConocimientoService } from './conocimiento.service';

@Module({
  imports: [LlmModule, CatalogoModule],
  controllers: [ConocimientoController],
  providers: [ConocimientoService],
  exports: [ConocimientoService],
})
export class ConocimientoModule {}
