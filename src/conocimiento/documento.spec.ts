// src/conocimiento/documento.spec.ts
import { textoDeProducto } from './documento';

describe('textoDeProducto', () => {
  it('no incluye precio ni nivel de stock', () => {
    const texto = textoDeProducto({
      id: '1',
      sku: 'X',
      nombre: 'Cama Nube',
      descripcion: 'Suave',
      precio: 24990,
      nivel_stock: 'ultimas',
      subcategoria: 'Camas',
      mascota: 'gato',
    });
    expect(texto).toBe('Cama Nube. Camas. para gatos. Suave');
    expect(texto).not.toMatch(/24990|ultimas/);
  });
});
