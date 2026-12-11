const jsonBody = (schema) => ({
  required: true,
  content: { "application/json": { schema } },
});

const success = (schema = { type: "object" }) => ({
  description: "Operación exitosa",
  content: {
    "application/json": {
      schema: {
        allOf: [
          { $ref: "#/components/schemas/Success" },
          { type: "object", properties: { data: schema } },
        ],
      },
    },
  },
});

export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "AquaLink SD API",
    version: "1.0.0",
    description:
      "API REST para solicitudes de agua, agrupamiento geográfico y coordinación de entregas.",
  },
  servers: [{ url: "/api", description: "Mismo origen o proxy local de Vite" }],
  tags: [
    { name: "Disponibilidad" },
    { name: "Autenticación" },
    { name: "Solicitudes" },
    { name: "Proveedores" },
    { name: "Grupos" },
    { name: "Dashboard" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Disponibilidad"],
        summary: "Comprueba API y SQLite",
        responses: {
          200: success({ $ref: "#/components/schemas/Health" }),
          503: { description: "Persistencia no disponible" },
        },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Autenticación"],
        summary: "Registra un ciudadano",
        requestBody: jsonBody({ $ref: "#/components/schemas/Register" }),
        responses: {
          201: success({ $ref: "#/components/schemas/AuthData" }),
          400: { $ref: "#/components/responses/BadRequest" },
          409: { description: "Correo ya registrado" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Autenticación"],
        summary: "Inicia sesión",
        requestBody: jsonBody({ $ref: "#/components/schemas/Login" }),
        responses: {
          200: success({ $ref: "#/components/schemas/AuthData" }),
          401: { description: "Credenciales incorrectas" },
        },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Autenticación"],
        summary: "Devuelve el perfil autenticado",
        security: [{ bearerAuth: [] }],
        responses: {
          200: success({ $ref: "#/components/schemas/User" }),
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/solicitudes": {
      get: {
        tags: ["Solicitudes"],
        summary: "Lista solicitudes accesibles",
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: "query", name: "sector", schema: { type: "string" } },
          {
            in: "query",
            name: "estado",
            schema: {
              type: "string",
              enum: [
                "PENDIENTE",
                "AGRUPADA",
                "CONFIRMADA",
                "EN_CAMINO",
                "ENTREGADA",
              ],
            },
          },
        ],
        responses: {
          200: success({
            type: "array",
            items: { $ref: "#/components/schemas/Request" },
          }),
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
      post: {
        tags: ["Solicitudes"],
        summary: "Registra una solicitud ciudadana",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({ $ref: "#/components/schemas/RequestInput" }),
        responses: {
          201: success({ $ref: "#/components/schemas/Request" }),
          400: { $ref: "#/components/responses/BadRequest" },
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/solicitudes/{id}": {
      get: {
        tags: ["Solicitudes"],
        summary: "Consulta una solicitud accesible",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/id" }],
        responses: {
          200: success({ $ref: "#/components/schemas/Request" }),
          404: { description: "Solicitud inexistente o fuera del alcance" },
        },
      },
    },
    "/proveedores": {
      get: {
        tags: ["Proveedores"],
        summary: "Lista proveedores disponibles",
        responses: {
          200: success({
            type: "array",
            items: { $ref: "#/components/schemas/Provider" },
          }),
        },
      },
    },
    "/proveedores/{id}": {
      get: {
        tags: ["Proveedores"],
        summary: "Consulta un proveedor",
        parameters: [{ $ref: "#/components/parameters/id" }],
        responses: {
          200: success({ $ref: "#/components/schemas/Provider" }),
          404: { description: "Proveedor inexistente" },
        },
      },
    },
    "/grupos": {
      get: {
        tags: ["Grupos"],
        summary: "Lista grupos accesibles",
        security: [{ bearerAuth: [] }],
        responses: {
          200: success({
            type: "array",
            items: { $ref: "#/components/schemas/Group" },
          }),
        },
      },
    },
    "/grupos/{id}": {
      get: {
        tags: ["Grupos"],
        summary: "Consulta detalle de grupo",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/id" }],
        responses: {
          200: success({ $ref: "#/components/schemas/Group" }),
          404: { description: "Grupo inexistente o fuera del alcance" },
        },
      },
    },
    "/grupos/generar": {
      post: {
        tags: ["Grupos"],
        summary: "Agrupa solicitudes pendientes para un proveedor",
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({
          type: "object",
          required: ["proveedorId"],
          properties: { proveedorId: { type: "integer", example: 1 } },
        }),
        responses: {
          200: success({ $ref: "#/components/schemas/GroupingResult" }),
          409: {
            description: "Proveedor no disponible o conflicto de negocio",
          },
        },
      },
    },
    "/grupos/{id}/estado": {
      patch: {
        tags: ["Grupos"],
        summary: "Avanza el estado de un grupo y sus solicitudes",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/id" }],
        requestBody: jsonBody({
          type: "object",
          required: ["estado"],
          properties: {
            estado: {
              type: "string",
              enum: ["CONFIRMADO", "EN_CAMINO", "ENTREGADO"],
            },
          },
        }),
        responses: {
          200: success({ $ref: "#/components/schemas/Group" }),
          409: { description: "Transición de estado inválida" },
        },
      },
    },
    "/dashboard": {
      get: {
        tags: ["Dashboard"],
        summary: "Indicadores calculados desde SQLite",
        security: [{ bearerAuth: [] }],
        responses: { 200: success({ $ref: "#/components/schemas/Dashboard" }) },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    parameters: {
      id: {
        in: "path",
        name: "id",
        required: true,
        schema: { type: "integer", minimum: 1 },
      },
    },
    responses: {
      BadRequest: {
        description: "Entrada inválida",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
          },
        },
      },
      Unauthorized: {
        description: "Autenticación requerida",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
          },
        },
      },
    },
    schemas: {
      Success: {
        type: "object",
        required: ["success", "data"],
        properties: { success: { type: "boolean", example: true }, data: {} },
      },
      Error: {
        type: "object",
        required: ["success", "message"],
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
        },
      },
      Health: {
        type: "object",
        properties: {
          status: { type: "string" },
          database: { type: "string" },
          service: { type: "string" },
          timestamp: { type: "string", format: "date-time" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer" },
          nombre: { type: "string" },
          correo: { type: "string", format: "email" },
          rol: { type: "string", enum: ["CIUDADANO", "PROVEEDOR"] },
        },
      },
      Register: {
        type: "object",
        required: ["nombre", "correo", "password"],
        properties: {
          nombre: { type: "string", maxLength: 80 },
          correo: { type: "string", format: "email" },
          password: { type: "string", minLength: 8, maxLength: 128 },
        },
      },
      Login: {
        type: "object",
        required: ["correo", "password"],
        properties: {
          correo: { type: "string", format: "email" },
          password: { type: "string" },
        },
      },
      AuthData: {
        type: "object",
        properties: {
          usuario: { $ref: "#/components/schemas/User" },
          token: { type: "string" },
        },
      },
      RequestInput: {
        type: "object",
        required: ["sector", "direccion", "latitud", "longitud", "litros"],
        properties: {
          nombre: {
            type: "string",
            description:
              "Aceptado en modo demo; en modo autenticado el nombre proviene del JWT.",
          },
          sector: { type: "string" },
          direccion: { type: "string" },
          latitud: { type: "number", minimum: -90, maximum: 90 },
          longitud: { type: "number", minimum: -180, maximum: 180 },
          litros: { type: "integer", minimum: 1, maximum: 10000 },
        },
      },
      Request: {
        type: "object",
        properties: {
          id: { type: "integer" },
          usuarioId: { type: "integer" },
          nombre: { type: "string" },
          sector: { type: "string" },
          direccion: { type: "string" },
          latitud: { type: "number" },
          longitud: { type: "number" },
          litros: { type: "integer" },
          estado: { type: "string" },
          grupoId: { type: "integer", nullable: true },
          costoEstimado: { type: "number", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Provider: {
        type: "object",
        properties: {
          id: { type: "integer" },
          nombre: { type: "string" },
          nombreComercial: { type: "string" },
          capacidadLitros: { type: "integer" },
          costoPorViaje: { type: "number" },
          disponible: { type: "boolean" },
        },
      },
      Group: {
        type: "object",
        properties: {
          id: { type: "integer" },
          sector: { type: "string" },
          proveedorId: { type: "integer" },
          capacidad: { type: "integer" },
          litrosTotales: { type: "integer" },
          costoTotal: { type: "number" },
          costoIndividualReferencia: { type: "number" },
          ahorroEstimado: { type: "number" },
          estado: { type: "string" },
          solicitudes: {
            type: "array",
            items: { $ref: "#/components/schemas/Request" },
          },
        },
      },
      GroupingResult: {
        type: "object",
        properties: {
          gruposGenerados: {
            type: "array",
            items: { $ref: "#/components/schemas/Group" },
          },
          solicitudesPendientes: { type: "integer" },
          motivosPendientes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "integer" },
                motivo: { type: "string" },
              },
            },
          },
          litrosAgrupados: { type: "integer" },
          ahorroEstimado: { type: "number" },
          notaAhorro: { type: "string" },
        },
      },
      Dashboard: {
        type: "object",
        properties: {
          totalSolicitudes: { type: "integer" },
          solicitudesPendientes: { type: "integer" },
          pedidosColectivos: { type: "integer" },
          litrosSolicitados: { type: "integer" },
          litrosEntregados: { type: "integer" },
          hogaresAtendidos: { type: "integer" },
          viajesPlanificados: { type: "integer" },
          ahorroEstimado: { type: "number" },
          costoReferenciaTotal: { type: "number" },
          costoColectivoTotal: { type: "number" },
          demandaPorSector: { type: "array", items: { type: "object" } },
          solicitudesPorEstado: { type: "array", items: { type: "object" } },
          ocupacionPorGrupo: { type: "array", items: { type: "object" } },
        },
      },
    },
  },
};
