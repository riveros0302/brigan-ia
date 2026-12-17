// src/chat/dto/mensaje.dto.ts
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';

export class MensajeHistorialDto {
  @IsIn(['user', 'model'])
  rol!: 'user' | 'model';

  @IsString()
  @Length(1, 2000)
  texto!: string;
}

export class MensajeDto {
  @IsString()
  @Length(1, 500)
  mensaje!: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true }) // valida cada elemento del arreglo
  @Type(() => MensajeHistorialDto) // convierte cada elemento a la clase de arriba
  historial?: MensajeHistorialDto[];
}
