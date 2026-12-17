// src/chat/chat.service.ts
import { Injectable } from '@nestjs/common';
import type { Content } from '@google/genai';
import { ConocimientoService } from '../conocimiento/conocimiento.service';
import { HerramientasService } from '../herramientas/herramientas.service';
import { LlmService } from '../llm/llm.service';
import { MensajeDto } from './dto/mensaje.dto';
import { PROMPT_SISTEMA } from './prompt-sistema';

@Injectable()
export class ChatService {
  constructor(
    private readonly llm: LlmService,
    private readonly conocimiento: ConocimientoService,
    private readonly herramientas: HerramientasService,
  ) {}

  /** Respuesta completa (para POST /chat y para los evals). */
  async responder(dto: MensajeDto): Promise<string> {
    let texto = '';
    for await (const fragmento of this.responderEnVivo(dto)) texto += fragmento;
    return texto;
  }

  /** Respuesta por fragmentos (para POST /chat/stream). */
  async *responderEnVivo(dto: MensajeDto): AsyncGenerator<string> {
    const instrucciones = await this.armarInstrucciones(dto.mensaje);
    yield* this.llm.conversar(
      this.armarConversacion(dto),
      instrucciones,
      this.herramientas.declaraciones,
      (nombre, args) => this.herramientas.ejecutar(nombre, args),
    );
  }

  /** RAG: reglas + los fragmentos de información más parecidos a la pregunta. */
  private async armarInstrucciones(pregunta: string): Promise<string> {
    const fragmentos = await this.conocimiento.buscar(pregunta);
    const contexto = fragmentos.length
      ? fragmentos
          .map((f, i) => `[${i + 1}] (${f.origen}) ${f.contenido}`)
          .join('\n')
      : '(no se encontró información relacionada)';
    return `${PROMPT_SISTEMA}\nINFORMACIÓN RELEVANTE:\n${contexto}`;
  }

  /** Historial + mensaje nuevo, en el formato que entiende Gemini. */
  private armarConversacion(dto: MensajeDto): Content[] {
    const anteriores: Content[] = (dto.historial ?? []).map((m) => ({
      role: m.rol,
      parts: [{ text: m.texto }],
    }));
    return [...anteriores, { role: 'user', parts: [{ text: dto.mensaje }] }];
  }
}
