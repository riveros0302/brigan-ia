// src/llm/llm.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, type Content, type Part } from '@google/genai';
import type { EjecutarHerramienta, Herramienta } from './herramienta';

/** Freno de seguridad: máximo de rondas de herramientas por pregunta. */
const MAX_VUELTAS = 3;

export type TipoEmbedding = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  private readonly ai: GoogleGenAI;
  private readonly modelo: string;
  private readonly modeloEmbedding: string;

  constructor(config: ConfigService) {
    this.ai = new GoogleGenAI({
      apiKey: config.getOrThrow<string>('GEMINI_API_KEY'),
    });
    this.modelo = config.getOrThrow<string>('GEMINI_MODELO');
    this.modeloEmbedding = config.getOrThrow<string>('GEMINI_MODELO_EMBEDDING');
  }

  /**
   * Conversa con el modelo y entrega el texto por fragmentos, a medida que se genera.
   * Si el modelo pide herramientas, las ejecuta y vuelve a llamarlo con los resultados.
   */
  async *conversar(
    contents: Content[],
    instrucciones: string,
    herramientas: Herramienta[] = [],
    ejecutar?: EjecutarHerramienta,
  ): AsyncGenerator<string> {
    const historial = [...contents];
    const tools =
      herramientas.length > 0
        ? [
            {
              functionDeclarations: herramientas.map((h) => ({
                name: h.nombre,
                description: h.descripcion,
                parametersJsonSchema: h.parametros,
              })),
            },
          ]
        : undefined;

    for (let vuelta = 0; vuelta < MAX_VUELTAS; vuelta++) {
      const flujo = await this.conReintentos(() =>
        this.ai.models.generateContentStream({
          model: this.modelo,
          contents: historial,
          config: { systemInstruction: instrucciones, temperature: 0.3, tools },
        }),
      );

      const partesDelModelo: Part[] = [];
      for await (const fragmento of flujo) {
        const partes = fragmento.candidates?.[0]?.content?.parts ?? [];
        partesDelModelo.push(...partes);
        for (const parte of partes) {
          if (parte.text && !parte.thought) yield parte.text;
        }
      }

      const llamadas = partesDelModelo.filter((p) => p.functionCall);
      if (llamadas.length === 0 || !ejecutar) return; // ya respondió con texto

      // Se devuelven TODAS las partes del modelo tal cual (incluye datos internos
      // que Gemini exige recibir de vuelta junto a las llamadas a funciones).
      historial.push({ role: 'model', parts: partesDelModelo });

      const respuestas: Part[] = [];
      for (const { functionCall } of llamadas) {
        const nombre = functionCall!.name ?? '';
        this.logger.log(
          `Herramienta: ${nombre} ${JSON.stringify(functionCall!.args ?? {})}`,
        );
        const resultado = await ejecutar(nombre, functionCall!.args ?? {});
        respuestas.push({
          functionResponse: { name: nombre, response: { resultado } },
        });
      }
      historial.push({ role: 'user', parts: respuestas });
    }

    yield 'No pude resolver tu consulta. Escríbenos por WhatsApp y te ayudamos 🐾';
  }

  /** Igual que conversar(), pero espera la respuesta completa. */
  async responder(
    contents: Content[],
    instrucciones: string,
    herramientas: Herramienta[] = [],
    ejecutar?: EjecutarHerramienta,
  ): Promise<string> {
    let texto = '';
    for await (const fragmento of this.conversar(
      contents,
      instrucciones,
      herramientas,
      ejecutar,
    )) {
      texto += fragmento;
    }
    return texto;
  }

  /** Convierte textos en embeddings de 768 números. Máximo 100 textos por llamada. */
  async vectorizar(textos: string[], tipo: TipoEmbedding): Promise<number[][]> {
    const r = await this.ai.models.embedContent({
      model: this.modeloEmbedding,
      contents: textos,
      config: { taskType: tipo, outputDimensionality: 768 },
    });
    return (r.embeddings ?? []).map((e) => e.values ?? []);
  }

  /**
   * Ejecuta una llamada a Gemini y la reintenta si el error es temporal
   * (servidor sobrecargado). Espera 1, 3 y 7 segundos entre intentos.
   */
  private async conReintentos<T>(llamada: () => Promise<T>): Promise<T> {
    const esperas = [1000, 3000, 7000];
    for (let intento = 0; ; intento++) {
      try {
        return await llamada();
      } catch (error) {
        const status = (error as { status?: number }).status;
        const esTemporal = status === 503 || status === 500;
        if (!esTemporal || intento >= esperas.length) throw error;

        this.logger.warn(
          `Gemini respondió ${status}. Reintento ${intento + 1} en ${esperas[intento] / 1000} s`,
        );
        await new Promise((resolver) => setTimeout(resolver, esperas[intento]));
      }
    }
  }
}
