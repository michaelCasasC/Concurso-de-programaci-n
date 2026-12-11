import { describe, expect, it } from 'vitest';
import { allocateTripCost, calculateSavingsCentavos } from '../../src/algorithms/costs.js';
import { groupRequests } from '../../src/algorithms/grouping.js';
import { haversineKm, normalizeSector } from '../../src/algorithms/geo.js';
import { canTransitionGroupState, requestStateForGroup } from '../../src/algorithms/group-status.js';

describe('geografía y sectores', () => {
  it('Haversine retorna cero para coordenadas iguales y distancia pequeña para puntos cercanos', () => {
    const point = { latitud: -0.253, longitud: -79.1754 };
    expect(haversineKm(point, point)).toBe(0);
    expect(haversineKm(point, { latitud: -0.252, longitud: -79.1754 })).toBeLessThan(1);
  });

  it('normaliza acentos, mayúsculas y espacios', () => {
    expect(normalizeSector('  RÍO   Verde ')).toBe('rio verde');
  });
});

describe('agrupamiento voraz', () => {
  const provider = { capacidadLitros: 10000 };
  const request = (id, litros, sector = 'Los Rosales', latitud = -0.253, longitud = -79.1754) => ({
    id, litros, sector, latitud, longitud,
  });

  it('agrupa puntos próximos del mismo sector', () => {
    const result = groupRequests([
      request(1, 1000),
      request(2, 1500, ' los   rosales ', -0.252),
    ], provider);
    expect(result.groups).toHaveLength(1);
    expect(result.groups[0].litrosTotales).toBe(2500);
  });

  it('separa puntos lejanos, sectores diferentes y excesos de capacidad', () => {
    const result = groupRequests([
      request(1, 9000),
      request(2, 2000, 'Los Rosales', -0.27),
      request(3, 1000, 'Centro'),
      request(4, 12000, 'Centro'),
    ], provider);
    expect(result.groups).toHaveLength(3);
    expect(result.pendientes).toEqual([{ id: 4, motivo: 'La solicitud supera la capacidad del proveedor' }]);
  });

  it('ordena solicitudes por litros descendentes y respeta la capacidad creando viajes adicionales', () => {
    const result = groupRequests([
      request(2, 5000), request(1, 6000), request(3, 4000),
    ], provider);
    expect(result.groups.map((group) => group.litrosTotales)).toEqual([10000, 5000]);
    expect(result.groups.flatMap((group) => group.requests.map((item) => item.id))).toContain(1);
  });
});

describe('distribución económica y estados', () => {
  it('asigna centavos restantes por mayor residuo y empata por id', () => {
    const result = allocateTripCost(3000, [
      { id: 1, litros: 1000 }, { id: 2, litros: 1500 }, { id: 3, litros: 2000 },
    ]);
    expect(result).toEqual([
      { id: 1, costoEstimadoCentavos: 667 },
      { id: 2, costoEstimadoCentavos: 1000 },
      { id: 3, costoEstimadoCentavos: 1333 },
    ]);
    expect(result.reduce((sum, item) => sum + item.costoEstimadoCentavos, 0)).toBe(3000);
  });

  it('estima el ahorro hipotético y valida las transiciones del grupo', () => {
    expect(calculateSavingsCentavos(5, 3000, 3000)).toBe(12000);
    expect(canTransitionGroupState('DISPONIBLE', 'CONFIRMADO')).toBe(true);
    expect(canTransitionGroupState('DISPONIBLE', 'ENTREGADO')).toBe(false);
    expect(requestStateForGroup('ENTREGADO')).toBe('ENTREGADA');
  });
});
