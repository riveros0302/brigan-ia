// src/llm/herramienta.ts
/**
 * Descripción de una herramienta que el modelo puede pedir ejecutar.
 * Es independiente de Gemini: si cambias de proveedor, este tipo no cambia.
 */
export interface Herramienta {
  nombre: string;
  descripcion: string;
  /** JSON Schema de los parámetros. */
  parametros: Record<string, unknown>;
}

/** Función que ejecuta una herramienta y devuelve su resultado. */
export type EjecutarHerramienta = (
  nombre: string,
  args: Record<string, unknown>,
) => Promise<unknown>;
