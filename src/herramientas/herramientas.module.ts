// src/herramientas/herramientas.module.ts
import { Module } from '@nestjs/common';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { HerramientasService } from './herramientas.service';

@Module({
  imports: [CatalogoModule],
  providers: [HerramientasService],
  exports: [HerramientasService],
})
export class HerramientasModule {}
