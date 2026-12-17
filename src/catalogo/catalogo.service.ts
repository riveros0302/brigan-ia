// src/catalogo/catalogo.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { esquemaProducto, normalizar, type Producto } from './producto';

const DURACION_CACHE_MS = 5 * 60_000; // 5 minutos

@Injectable()
export class CatalogoService {
  private readonly supabase: SupabaseClient;
  private cache: { productos: Producto[]; vence: number } | null = null;

  constructor(config: ConfigService) {
    // Base de BRIGAN, solo con la publishable key: únicamente puede ejecutar
    // las funciones security definer, igual que la tienda.
    this.supabase = createClient(
      config.getOrThrow<string>('BRIGAN_SUPABASE_URL'),
      config.getOrThrow<string>('BRIGAN_SUPABASE_PUBLISHABLE_KEY'),
      { auth: { persistSession: false } },
    );
  }

  /** Productos publicados en la tienda. Se guardan en caché 5 minutos. */
  async listar(): Promise<Producto[]> {
    if (this.cache && Date.now() < this.cache.vence)
      return this.cache.productos;

    const { data, error } = await this.supabase.rpc('tienda_catalogo');
    if (error) throw new Error(`tienda_catalogo(): ${error.message}`);

    const productos = z.array(esquemaProducto).parse(data);
    this.cache = { productos, vence: Date.now() + DURACION_CACHE_MS };
    return productos;
  }

  /** Busca un producto por nombre (sin importar mayúsculas ni tildes). */
  async buscarPorNombre(nombre: string): Promise<Producto | undefined> {
    const buscado = normalizar(nombre);
    const productos = await this.listar();
    return (
      productos.find((p) => normalizar(p.nombre) === buscado) ??
      productos.find((p) => normalizar(p.nombre).includes(buscado))
    );
  }
}
