// src/catalogo/producto.spec.ts
import { formatearPrecio, normalizar } from './producto';

describe('producto', () => {
  it('normalizar quita mayúsculas, tildes y espacios', () => {
    expect(normalizar('  CAMÁ Nube ')).toBe('cama nube');
  });

  it('formatearPrecio usa el formato chileno', () => {
    expect(formatearPrecio(12990)).toBe('$12.990');
  });
});
