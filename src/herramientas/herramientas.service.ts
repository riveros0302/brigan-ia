// src/herramientas/herramientas.service.ts
import { Injectable } from '@nestjs/common';
import { CatalogoService } from '../catalogo/catalogo.service';
import { formatearPrecio, normalizar } from '../catalogo/producto';
import type { Herramienta } from '../llm/herramienta';

const NIVEL_TEXTO = {
  disponible: 'disponible',
  ultimas: 'últimas unidades',
  agotado: 'agotado',
} as const;

/** El modelo envía los argumentos como JSON: se aceptan solo si son texto. */
const texto = (valor: unknown): string =>
  typeof valor === 'string' ? valor : '';

@Injectable()
export class HerramientasService {
  constructor(private readonly catalogo: CatalogoService) {}

  /** Lo que el modelo ve de cada herramienta: nombre, descripción y parámetros. */
  readonly declaraciones: Herramienta[] = [
    {
      nombre: 'consultar_producto',
      descripcion:
        'Precio y disponibilidad ACTUALES de un producto de Brigan. Úsala siempre antes de informar un precio o si hay stock.',
      parametros: {
        type: 'object',
        properties: {
          nombre: {
            type: 'string',
            description: 'Nombre del producto, tal como aparece en el catálogo',
          },
        },
        required: ['nombre'],
      },
    },
    {
      nombre: 'listar_por_categoria',
      descripcion:
        'Productos disponibles de una subcategoría (por ejemplo Camas, Juguetes, Snacks, Accesorios).',
      parametros: {
        type: 'object',
        properties: {
          subcategoria: {
            type: 'string',
            description: 'Nombre de la subcategoría',
          },
          mascota: {
            type: 'string',
            enum: ['perro', 'gato'],
            description: 'Filtra por mascota (opcional)',
          },
        },
        required: ['subcategoria'],
      },
    },
  ];

  /**
   * Ejecuta la herramienta que pidió el modelo.
   * Nunca devuelve cantidades de stock: solo el nivel (regla de Brigan).
   */
  async ejecutar(
    nombre: string,
    args: Record<string, unknown>,
  ): Promise<unknown> {
    switch (nombre) {
      case 'consultar_producto': {
        const p = await this.catalogo.buscarPorNombre(texto(args.nombre));
        if (!p) return { encontrado: false };
        return {
          encontrado: true,
          nombre: p.nombre,
          precio: formatearPrecio(p.precio),
          disponibilidad: NIVEL_TEXTO[p.nivel_stock],
        };
      }

      case 'listar_por_categoria': {
        const subcategoria = normalizar(texto(args.subcategoria));
        const mascota = texto(args.mascota);
        const productos = (await this.catalogo.listar()).filter(
          (p) =>
            normalizar(p.subcategoria) === subcategoria &&
            p.nivel_stock !== 'agotado' &&
            (!mascota || p.mascota === mascota || p.mascota === 'todas'),
        );
        return productos.slice(0, 8).map((p) => ({
          nombre: p.nombre,
          precio: formatearPrecio(p.precio),
          disponibilidad: NIVEL_TEXTO[p.nivel_stock],
        }));
      }

      default:
        return { error: `Herramienta desconocida: ${nombre}` };
    }
  }
}
