// src/chat/dto/mensaje.dto.ts
import { IsString, Length } from 'class-validator';

export class MensajeDto {
  @IsString()
  @Length(1, 500) // nadie manda un libro de 50 páginas
  mensaje!: string;
}
