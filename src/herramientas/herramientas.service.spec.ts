// src/herramientas/herramientas.service.spec.ts
import { CatalogoService } from '../catalogo/catalogo.service';
import type { Producto } from '../catalogo/producto';
import { HerramientasService } from './herramientas.service';

const productos: Producto[] = [
  {
    id: '1',
    sku: 'CAM-1',
    nombre: 'Cama Nube',
    descripcion: 'Cama acolchada',
    precio: 24990,
    nivel_stock: 'ultimas',
    subcategoria: 'Camas',
    mascota: 'gato',
  },
  {
    id: '2',
    sku: 'JUG-1',
    nombre: 'Pelota Dispensadora',
    descripcion: null,
    precio: 7990,
    nivel_stock: 'agotado',
    subcategoria: 'Juguetes',
    mascota: 'perro',
  },
];

// Mock: un CatalogoService falso que no se conecta a Supabase.
const catalogoFalso = {
  listar: jest.fn().mockResolvedValue(productos),
  buscarPorNombre: jest.fn((nombre: string) =>
    Promise.resolve(
      productos.find((p) =>
        p.nombre.toLowerCase().includes(nombre.toLowerCase()),
      ),
    ),
  ),
} as unknown as CatalogoService;

describe('HerramientasService', () => {
  const servicio = new HerramientasService(catalogoFalso);

  it('consultar_producto entrega precio formateado y nivel, nunca la cantidad', async () => {
    const r = await servicio.ejecutar('consultar_producto', {
      nombre: 'cama nube',
    });
    expect(r).toEqual({
      encontrado: true,
      nombre: 'Cama Nube',
      precio: '$24.990',
      disponibilidad: 'últimas unidades',
    });
    expect(JSON.stringify(r)).not.toMatch(/stock|cantidad/i);
  });

  it('consultar_producto avisa cuando no existe', async () => {
    await expect(
      servicio.ejecutar('consultar_producto', { nombre: 'pecera' }),
    ).resolves.toEqual({
      encontrado: false,
    });
  });

  it('listar_por_categoria no incluye productos agotados', async () => {
    const r = (await servicio.ejecutar('listar_por_categoria', {
      subcategoria: 'juguetes',
    })) as unknown[];
    expect(r).toHaveLength(0);
  });

  it('responde con error si la herramienta no existe', async () => {
    await expect(servicio.ejecutar('borrar_todo', {})).resolves.toEqual({
      error: 'Herramienta desconocida: borrar_todo',
    });
  });
});
