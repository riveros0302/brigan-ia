// src/config/entorno.ts
import { z } from 'zod';

/**
 * Variables de entorno del asistente. Si falta una o tiene mal formato,
 * el servidor no arranca y el mensaje dice cuál es.
 */
const esquemaEntorno = z.object({
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODELO: z.string().min(1),
  GEMINI_MODELO_EMBEDDING: z.string().min(1).default('gemini-embedding-001'),

  BRIGAN_SUPABASE_URL: z.url(),
  BRIGAN_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1)
    .refine((v) => !v.startsWith('sb_secret_'), {
      message: 'Aquí va la publishable key de Brigan, NUNCA la secret key',
    }),

  // ← en los módulos 5, 8 y 11 se agregan más variables aquí
  VECTORES_SUPABASE_URL: z.url(),
  VECTORES_SUPABASE_SECRET_KEY: z.string().min(1),
  ORIGENES_PERMITIDOS: z.string().min(1),
  REINDEXAR_TOKEN: z
    .string()
    .min(32, 'Usa un token largo y aleatorio (32+ caracteres)'),
});

export type Entorno = z.infer<typeof esquemaEntorno>;

export function validarEntorno(config: Record<string, unknown>): Entorno {
  const resultado = esquemaEntorno.safeParse(config);
  if (!resultado.success) {
    const errores = resultado.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Variables de entorno inválidas en el .env:\n${errores}`);
  }
  return resultado.data;
}
