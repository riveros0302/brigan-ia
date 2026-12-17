// src/catalogo/catalogo.controller.ts
import { Controller, Get } from '@nestjs/common';
import { CatalogoService } from './catalogo.service';

/** TEMPORAL: solo para comprobar que se lee el catálogo. Se borra en el módulo 9. */
@Controller('catalogo')
export class CatalogoController {
  constructor(private readonly catalogo: CatalogoService) {}

  @Get()
  listar() {
    return this.catalogo.listar();
  }
}
