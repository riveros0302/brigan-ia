// src/llm/llm.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class LlmService {
  private readonly ai: GoogleGenAI;
  private readonly modelo: string;

  constructor(config: ConfigService) {
    this.ai = new GoogleGenAI({ apiKey: config.getOrThrow('GEMINI_API_KEY') });
    this.modelo = config.getOrThrow('GEMINI_MODELO');
  }

  async responder(pregunta: string): Promise<string> {
    const respuesta = await this.ai.models.generateContent({
      model: this.modelo,
      contents: pregunta,
      config: { temperature: 0.3 },
    });
    return respuesta.text ?? '';
  }
}