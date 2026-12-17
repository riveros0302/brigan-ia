// src/conocimiento/documento.ts
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Producto } from '../catalogo/producto';

export type Origen = 'producto' | 'faq';

export interface Documento {
  origen: Origen;
  referencia: string; // id del producto o título de la pregunta
  contenido: string; // texto que se convierte en embedding
}

const MASCOTA: Record<Producto['mascota'], string> = {
  perro: 'para perros',
  gato: 'para gatos',
  todas: 'para perros y gatos',
};

/**
 * Texto que representa a un producto en la búsqueda.
 * SIN precio ni stock: cambian seguido y se leen frescos con las herramientas.
 */
export function textoDeProducto(p: Producto): string {
  return [p.nombre, p.subcategoria, MASCOTA[p.mascota], p.descripcion ?? '']
    .filter(Boolean)
    .join('. ');
}

/** Lee conocimiento/faq.md y lo corta en un fragmento por cada título "## ". */
export async function leerFaq(): Promise<Documento[]> {
  const ruta = join(process.cwd(), 'conocimiento', 'faq.md');
  const texto = await readFile(ruta, 'utf-8');
  return texto
    .split(/^## /m)
    .slice(1) // lo que hay antes del primer "## " no es una pregunta
    .map((bloque) => {
      const [titulo, ...resto] = bloque.split('\n');
      return {
        origen: 'faq' as const,
        referencia: titulo.trim(),
        contenido: `${titulo.trim()}\n${resto.join('\n').trim()}`,
      };
    });
}
