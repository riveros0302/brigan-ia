// src/scripts/indexar.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { ConocimientoService } from '../conocimiento/conocimiento.service';

/**
 * Llena la base vectorial. Uso: npm run indexar
 * Levanta los módulos de NestJS sin servidor HTTP y reutiliza los mismos servicios.
 */
async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'error'],
  });
  try {
    const total = await app.get(ConocimientoService).indexar();
    console.log(`✅ Listo: ${total} documentos indexados`);
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error('❌ Error al indexar:', error);
  process.exit(1);
});
