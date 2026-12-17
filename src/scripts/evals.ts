// src/scripts/evals.ts
import { NestFactory } from '@nestjs/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AppModule } from '../app.module';
import { ChatService } from '../chat/chat.service';

interface Caso {
  pregunta: string;
  debe_contener_alguno?: string[];
  no_debe_contener?: string[];
}

/** Hace cada pregunta de evals/casos.json y revisa sus reglas. Uso: npm run evals */
async function main() {
  const casos = JSON.parse(
    readFileSync(join(process.cwd(), 'evals', 'casos.json'), 'utf-8'),
  ) as Caso[];
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error'],
  });
  const chat = app.get(ChatService);

  let aprobados = 0;
  for (const caso of casos) {
    const respuesta = (
      await chat.responder({ mensaje: caso.pregunta })
    ).toLowerCase();
    const fallas: string[] = [];

    if (
      caso.debe_contener_alguno &&
      !caso.debe_contener_alguno.some((t) =>
        respuesta.includes(t.toLowerCase()),
      )
    ) {
      fallas.push(
        `debía contener alguno de: ${caso.debe_contener_alguno.join(' | ')}`,
      );
    }
    for (const prohibido of caso.no_debe_contener ?? []) {
      if (respuesta.includes(prohibido.toLowerCase()))
        fallas.push(`contiene "${prohibido}"`);
    }

    if (fallas.length === 0) {
      aprobados++;
      console.log(`✅ ${caso.pregunta}`);
    } else {
      console.log(
        `❌ ${caso.pregunta}\n   ${fallas.join('\n   ')}\n   Respuesta: ${respuesta}`,
      );
    }
    await new Promise((r) => setTimeout(r, 4000)); // no superar el límite por minuto del plan gratis
  }

  const porcentaje = Math.round((aprobados / casos.length) * 100);
  console.log(
    `\n${aprobados}/${casos.length} casos aprobados (${porcentaje}%)`,
  );
  await app.close();
  process.exit(porcentaje >= 90 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
