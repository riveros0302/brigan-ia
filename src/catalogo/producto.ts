// src/catalogo/producto.ts
import { z } from 'zod';

/** Lo que entrega tienda_catalogo() y que el asistente necesita. */
export const esquemaProducto = z.object({
  id: z.string(),
  sku: z.string(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  precio: z.number().int(),
  nivel_stock: z.enum(['disponible', 'ultimas', 'agotado']),
  subcategoria: z.string(),
  mascota: z.enum(['perro', 'gato', 'todas']),
});

export type Producto = z.infer<typeof esquemaProducto>;

/** Minúsculas y sin tildes, para comparar textos escritos por personas. */
export function normalizar(texto: string): string {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

/** Precio CLP entero → "$12.990". */
export function formatearPrecio(precio: number): string {
  return `$${precio.toLocaleString('es-CL')}`;
}
