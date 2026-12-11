export function allocateTripCost(totalCents, requests) {
  const totalLiters = requests.reduce(
    (sum, request) => sum + request.litros,
    0,
  );
  if (!Number.isInteger(totalCents) || totalCents < 0 || totalLiters <= 0) {
    throw new RangeError(
      "Se requiere un costo en centavos no negativo y litros totales positivos",
    );
  }

  const allocations = requests.map((request) => {
    const numerator = totalCents * request.litros;
    return {
      id: request.id,
      costoEstimadoCentavos: Math.floor(numerator / totalLiters),
      residuo: numerator % totalLiters,
    };
  });

  const remaining =
    totalCents -
    allocations.reduce((sum, item) => sum + item.costoEstimadoCentavos, 0);
  const priority = [...allocations].sort(
    (a, b) => b.residuo - a.residuo || a.id - b.id,
  );
  for (let index = 0; index < remaining; index += 1) {
    priority[index].costoEstimadoCentavos += 1;
  }
  return allocations.map(({ id, costoEstimadoCentavos }) => ({
    id,
    costoEstimadoCentavos,
  }));
}

export function calculateSavingsCentavos(
  requestCount,
  individualTripCents,
  collectiveTripCents,
) {
  if (!Number.isInteger(requestCount) || requestCount < 1) return 0;
  return requestCount * individualTripCents - collectiveTripCents;
}
