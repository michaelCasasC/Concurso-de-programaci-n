const dollars = (cents) => (cents == null ? null : cents / 100);

export function serializeUser(user) {
  return {
    id: user.id,
    nombre: user.nombre,
    correo: user.correo,
    rol: user.rol,
  };
}

export function serializeRequest(request) {
  return {
    id: request.id,
    usuarioId: request.usuarioId,
    nombre: request.usuario?.nombre ?? null,
    sector: request.sector,
    direccion: request.direccion,
    latitud: request.latitud,
    longitud: request.longitud,
    litros: request.litros,
    estado: request.estado,
    grupoId: request.grupoId,
    costoEstimado: dollars(request.costoEstimadoCentavos),
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
  };
}

export function serializeProvider(provider) {
  return {
    id: provider.id,
    usuarioId: provider.usuarioId,
    nombre: provider.usuario?.nombre ?? provider.nombreComercial,
    nombreComercial: provider.nombreComercial,
    capacidadLitros: provider.capacidadLitros,
    costoPorViaje: dollars(provider.costoPorViajeCentavos),
    disponible: provider.disponible,
  };
}

export function serializeGroup(group, requestFilter = () => true) {
  const requests = (group.solicitudes || []).filter(requestFilter);
  const requestCount = group.solicitudes?.length || 0;
  return {
    id: group.id,
    sector: group.sector,
    proveedorId: group.proveedorId,
    proveedor: group.proveedor?.nombreComercial,
    capacidad: group.capacidadLitros,
    capacidadLitros: group.capacidadLitros,
    litrosTotales: group.litrosTotales,
    costoTotal: dollars(group.costoTotalCentavos),
    costoIndividualReferencia: dollars(
      group.costoIndividualReferenciaCentavos * requestCount,
    ),
    ahorroEstimado: dollars(group.ahorroEstimadoCentavos),
    porcentajeAhorroEstimado:
      group.costoIndividualReferenciaCentavos * requestCount > 0
        ? (group.ahorroEstimadoCentavos /
            (group.costoIndividualReferenciaCentavos * requestCount)) *
          100
        : 0,
    estado: group.estado,
    solicitudes: requests.map(serializeRequest),
    createdAt: group.createdAt,
    updatedAt: group.updatedAt,
  };
}
