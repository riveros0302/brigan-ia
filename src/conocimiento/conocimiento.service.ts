// src/conocimiento/conocimiento.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { CatalogoService } from '../catalogo/catalogo.service';
import { LlmService } from '../llm/llm.service';
import {
  leerFaq,
  textoDeProducto,
  type Documento,
  type Origen,
} from './documento';

/** Resultados con menos similitud que esto se descartan. Ajústalo probando. */
const SIMILITUD_MINIMA = 0.5;
const TAMANO_LOTE = 50;

export interface Fragmento {
  origen: Origen;
  referencia: string;
  contenido: string;
  similitud: number;
}

@Injectable()
export class ConocimientoService {
  private readonly logger = new Logger(ConocimientoService.name);
  private readonly vectores: SupabaseClient;

  constructor(
    config: ConfigService,
    private readonly llm: LlmService,
    private readonly catalogo: CatalogoService,
  ) {
    // Base PROPIA del asistente (proyecto Supabase aparte). La secret key
    // vive solo en este servidor.
    this.vectores = createClient(
      config.getOrThrow<string>('VECTORES_SUPABASE_URL'),
      config.getOrThrow<string>('VECTORES_SUPABASE_SECRET_KEY'),
      { auth: { persistSession: false } },
    );
  }

  /** Vuelve a crear todos los embeddings: productos + preguntas frecuentes. */
  async indexar(): Promise<number> {
    const productos = await this.catalogo.listar();
    const documentos: Documento[] = [
      ...productos.map((p) => ({
        origen: 'producto' as const,
        referencia: p.id,
        contenido: textoDeProducto(p),
      })),
      ...(await leerFaq()),
    ];

    const filas: (Documento & { embedding: number[] })[] = [];
    for (let i = 0; i < documentos.length; i += TAMANO_LOTE) {
      const lote = documentos.slice(i, i + TAMANO_LOTE);
      const vectores = await this.llm.vectorizar(
        lote.map((d) => d.contenido),
        'RETRIEVAL_DOCUMENT',
      );
      lote.forEach((d, j) => filas.push({ ...d, embedding: vectores[j] }));
    }

    // Reemplaza todo: borra lo anterior e inserta lo nuevo.
    const borrado = await this.vectores
      .from('documentos')
      .delete()
      .gte('id', 0);
    if (borrado.error)
      throw new Error(`Borrar documentos: ${borrado.error.message}`);

    const insercion = await this.vectores.from('documentos').insert(filas);
    if (insercion.error)
      throw new Error(`Insertar documentos: ${insercion.error.message}`);

    this.logger.log(`Indexados ${filas.length} documentos`);
    return filas.length;
  }

  /** Los fragmentos más parecidos a la pregunta. */
  async buscar(pregunta: string, cantidad = 5): Promise<Fragmento[]> {
    const [vector] = await this.llm.vectorizar([pregunta], 'RETRIEVAL_QUERY');
    const { data, error } = await this.vectores.rpc('buscar_documentos', {
      consulta: vector,
      cantidad,
    });
    if (error) throw new Error(`buscar_documentos(): ${error.message}`);
    return (data as Fragmento[]).filter((f) => f.similitud >= SIMILITUD_MINIMA);
  }
}
