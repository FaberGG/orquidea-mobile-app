# docs/api/ — Contrato de la API

**Responsabilidad:** guardar el contrato de la API REST que consume la app y documentar cómo se interpreta
desde el cliente.

| Archivo | Contenido |
|---|---|
| [`openapi.json`](openapi.json) | Especificación OpenAPI 3.1 generada por el backend (Springdoc). **No se edita a mano**: se reemplaza con cada exportación. Está excluido de Prettier |
| [`reportes-avistamiento.md`](reportes-avistamiento.md) | Endpoints de reportes ciudadanos de avistamiento (HU-18, HU-19, HU-20), con ejemplos y errores |
| [`estaciones.md`](estaciones.md) | **Contrato inferido** de las estaciones del sendero (HU-13, SCRUM-40/54): qué espera la app y qué cambiar si el backend lo implementa distinto |
| [`fichas-varias-fotos.md`](fichas-varias-fotos.md) | **Contrato inferido** de varias fotos por ficha (HU-7 v2.0, SCRUM-47/51): qué espera la app y qué cambiar si el backend lo implementa distinto |

Para explorarlo de forma visual: abrirlo en <https://editor.swagger.io> o usar la extensión *OpenAPI* de VS Code.

---

## 1. Generalidades

| Aspecto | Valor |
|---|---|
| URL base (desarrollo) | `http://localhost:8080`; las rutas ya incluyen `/api` |
| Autenticación | `Authorization: Bearer <JWT>` |
| Duración del token | `expiraEnSegundos` en la respuesta del login (ejemplo: 28800 s = 8 h) |
| Renovación de token | **No existe.** Al vencer, la API responde `401` y la app cierra la sesión |
| Cierre de sesión | **No existe endpoint.** Se cierra la sesión borrando el token del dispositivo |
| Idioma de los campos | Español, salvo los campos taxonómicos Darwin Core (`scientificNameID`, `scientificName`, `vernacularName`, `kingdom`, `phylum`, `class`, `order`, `family`, `genus`, `specificEpithet`, `infraspecificEpithet`) |

## 2. Endpoints por historia (Sprint 1)

| Método y ruta | Auth | HU | Respuestas |
|---|---|---|---|
| `POST /api/autenticacion/iniciar-sesion` | — | HU-1 | 200 `LoginResponse` · 400 · 401 |
| `GET /api/autenticacion/yo` | JWT | HU-1 (restaurar sesión) | 200 `AuthenticatedUserDto` · 401 |
| `POST /api/autenticacion/recuperar-contrasena` | — | HU-1.1 paso 1: envía código de 6 dígitos | 204 · 400 |
| `POST /api/autenticacion/restablecer-contrasena` | — | HU-1.1 paso 2: correo + código + nueva contraseña | 204 · 400 (código incorrecto o vencido) |
| `POST /api/autenticacion/registro` | — | HU-2 | 201 `RegisterResponse` · 400 · 409 |
| `POST /api/administradores/registrarAdmin` | Superadmin | HU-4 (`400` también por contraseña insegura, CA4 v2.0: mínimo 8 caracteres con mayúscula, minúscula y número) | 201 `RegisterResponse` · 400 · 401 · 403 · 409 |
| `GET /api/administradores` | Superadmin | HU-5 (listado, incluye inhabilitados) | 200 `AdministratorDto[]` · 401 · 403 |
| `PUT /api/administradores/{id}` | Superadmin | HU-5 (editar / inhabilitar con `habilitado`) | 200 `AdministratorDto` · 400 · 401 · 403 · 404 · 409 |
| `POST /api/administradores/{id}/revocar-acceso` | Superadmin | HU-5 (revocar) | 200 `AdministratorDto` · 401 · 403 · 404 · 409 |
| `GET /api/fichas-taxonomicas?categoria=&pagina=&tamano=` | — | HU-10 (paginado, máx. 50; la app no lo usa: lee la copia sincronizada) | 200 `PageResponse<TaxonDto>` · 400 |
| `GET /api/fichas-taxonomicas/sincronizacion?modificadoDesde=` | — | HU-21 (copia offline: todo sin parámetro, solo cambios con él) | 200 `TaxonSyncResponse` · 400 |
| `GET /api/fichas-taxonomicas/{id}` | — | HU-10 (detalle) | 200 `TaxonDto` · 404 |
| `POST /api/fichas-taxonomicas` | Admin | HU-7 (`multipart/form-data`) | 201 `TaxonDto` · 400 · 401 · 403 · 409 · 413 |
| `PUT /api/fichas-taxonomicas/{id}` | Admin | HU-8 (`multipart/form-data`, foto opcional) | 200 `TaxonDto` · 400 · 401 · 403 · 404 · 409 · 413 |
| `POST /api/reportes-avistamiento` | Usuario registrado | HU-18 (`multipart/form-data`, foto opcional) | 201/200 `OccurrenceDto` · 400 · 401 · 403 · 409 · 413 |
| `GET /api/reportes-avistamiento?pagina=&tamano=` | — | HU-20 (aprobados, paginado) | 200 `PageResponse<OccurrenceDto>` · 400 |
| `GET /api/reportes-avistamiento/pendientes` | Admin | HU-19 (cola, paginado) | 200 `PageResponse<OccurrenceDto>` · 401 · 403 |
| `POST /api/reportes-avistamiento/{id}/aprobar` · `/rechazar` | Admin | HU-19 | 200 `OccurrenceDto` · 401 · 403 · 404 · 409 |

Detalle de los reportes de avistamiento: [`reportes-avistamiento.md`](reportes-avistamiento.md).
Diferencias con el diseño de HE-07 y pendientes: [`docs/sprints/he-07-pendientes.md`](../sprints/he-07-pendientes.md).

## 3. Traducción contrato → app

Los DTO se traducen a modelos de la app en la carpeta `api/` de cada feature
([ARQUITECTURA §4](../architecture/ARQUITECTURA.md#4-flujo-de-datos)).

| API | App |
|---|---|
| `rol: USUARIO_REGISTRADO` / `ADMINISTRADOR` / `SUPERADMINISTRADOR` | `Role`: `user` / `admin` / `superadmin` (sin sesión: `visitor`) |
| `categoria: AVE` / `PLANTA` / `INSECTO` / `MAMIFERO` / `REPTIL` / `ANFIBIO` / `HONGO` (v2.0, SCRUM-49) | `SpeciesCategory`: `bird` / `plant` / `insect` / `mammal` / `reptile` / `amphibian` / `fungus` |
| `estadoConservacion: EX, EW, CR, EN, VU, NT, LC, DD, NE` (UICN) | `ConservationStatus` con los mismos códigos; etiquetas en español en la UI |
| `nombre`, `apellido`, `correo`, `contrasena` | `firstName`, `lastName`, `email`, `password` |
| Ficha: `id` | `taxonID` (modelo Taxon) |
| `scientificNameID`, `scientificName`, `vernacularName`, `kingdom`, `phylum`, `class`, `order`, `family`, `genus`, `specificEpithet`, `infraspecificEpithet` | Mismo nombre (solo `scientificName` es obligatorio) |
| `alimentacion`, `rolEnHumedal`, `urlFoto`, `habilitado` | `diet`, `wetlandRole`, `photoUrl`, `isEnabled` |
| `occurrenceRemarks`, `recordedBy`, `kingdom` (`ANIMALIA`…`DESCONOCIDO`), `estado` (`PENDIENTE`…) | `remarks`, `author`, `Kingdom` (`animalia`…`unknown`), `SightingStatus` (`pending`…) |

### Anuncios (HE-06, confirmado en `dev` del backend)

| Método y ruta | Auth | HU | Respuesta |
|---|---|---|---|
| `GET /api/anuncios` | Público | HU-17 | `200 AnnouncementResponse[]`, orden descendente por `fechaCreacion`; arreglo vacío si no hay anuncios |
| `POST /api/anuncios` | Admin y superadmin | HU-16, HU-23 | `201 AnnouncementResponse` (incluye `prioridad`, `estado`, `fechaExpiracion` y `expirado`) |
| `GET /api/anuncios/administracion` | Admin y superadmin | HU-24, SCRUM-71 | `200 AnnouncementResponse[]` con todos, también inactivos y vencidos |
| `PATCH /api/anuncios/{id}/ocultar` · `/mostrar` | Admin y superadmin | HU-24 | `200 AnnouncementResponse`; mostrar uno vencido → `409` |
| `PATCH /api/anuncios/{id}/actualizar` | Admin y superadmin | SCRUM-71 | Cuerpo `AnnouncementUpdateRequest`: `titulo`, `descripcion`, `prioridad`, `fechaExpiracion`, todos opcionales; los que no se envían se conservan (no se puede quitar la fecha). Fecha pasada → `400`. `200 AnnouncementResponse` |

`AnnouncementResponse`: `id` (UUID), `titulo`, `descripcion`, `fechaCreacion` (UTC ISO-8601). El archivo
generado `openapi.json` aún debe regenerarse desde el backend para reflejar estas rutas; el cliente valida
el DTO de respuesta en `features/content/schemas/announcement-list.schema.ts`.

## 4. Errores

Las respuestas de error usan `ApiErrorResponse`:

```json
{ "fecha": "…", "estado": 401, "error": "Unauthorized", "mensaje": "Correo o contraseña incorrectos.", "ruta": "/api/…" }
```

- `mensaje` está pensado para mostrarse al usuario y coincide con los textos de los criterios de aceptación.
- **No hay código de error de negocio**: los casos se distinguen solo por el estado HTTP y el endpoint.
- Regla de la app: ver [CODIGO §10](../conventions/CODIGO.md#10-errores).

Mensajes que el contrato agrega y que no están en las historias:

| Endpoint | Estado | Mensaje |
|---|---|---|
| Crear / editar ficha | 409 | Ya existe una ficha con ese nombre científico |
| Crear / editar ficha | 413 | La imagen supera el tamaño máximo (10 MB) |
| Restablecer contraseña | 400 | Código incorrecto o vencido |

## 5. Brechas con las historias de usuario

Pendientes de resolver con el equipo de backend / Product Owner:

| # | Brecha | Impacto |
|---|---|---|
| B1 | No existe `DELETE /api/fichas-taxonomicas/{id}` | **HU-9 bloqueada** |
| B2 | El backend ya expone `GET /api/administradores`, pero no `GET /api/administradores/{id}` | La app obtiene el detalle desde el listado completo; conviene agregar GET individual si el listado se pagina |
| B3 | `registrarAdmin` no documenta el error de "límite de administradores alcanzado" (HU-4 CA2) | No se sabe qué estado devuelve; si también es 409, solo se distingue por `mensaje` |
| B4 | Los endpoints de administradores declaran sus errores con `ApiResponse` (esquema vacío) en lugar de `ApiErrorResponse` | Confirmar que en la práctica devuelven `ApiErrorResponse` |
| B5 | HU-1.1 dice "correo con instrucciones", pero la API usa un **código de 6 dígitos** que se ingresa en la app | Alinear el texto de la HU con el Product Owner; la app implementa el flujo de dos pasos |
| B6 | Campos con nombres en dos idiomas (Darwin Core en inglés, el resto en español) | Sin impacto funcional; decisión del backend |
| B7 | `TaxonRequest` / `TaxonDto` no tienen **reino, filo (división) y clase**, que el diseño de Crear y Editar ficha muestra como taxonomía | El formulario y el detalle solo piden y muestran orden, familia y género. Falta decidir si el backend los agrega (y si son obligatorios) |
| B8 | ~~`categoria` solo acepta `AVE`, `PLANTA` e `INSECTO`~~ | **Resuelto en v2.0** (SCRUM-49 / SCRUM-53): el enum agrega `MAMIFERO`, `REPTIL`, `ANFIBIO` y `HONGO`, y la app los ofrece en el listado y en el formulario |
| B9 | No hay búsqueda de fichas (ni por nombre) | Se omite el buscador del encabezado hasta que exista el endpoint |
| B10 | No hay fuente de autocompletado por nombre científico (el diseño muestra sugerencias y "Auto" en la taxonomía) | Los campos de taxonomía se llenan a mano. Requiere un endpoint o un servicio externo de taxonomía, a decidir |
| B11 | No se clasifica el **rol de cada especie en el humedal** (`rolEnHumedal` es texto libre) | Se muestra solo como texto en el detalle y el formulario |
| B12 | El diseño ofrece **quitar foto** al editar; la API conserva la actual si no se envía una nueva | No hay forma de quitar la foto de una ficha |
| B13 | `POST/GET /api/anuncios` (HU-16/17) ya están confirmados en controladores y DTOs de `dev`, pero faltan en `openapi.json` | HU-16/17 consumen el contrato actual; regenerar el OpenAPI desde el backend para que el archivo refleje las rutas |
| B14 | `GET/PUT /api/componentes`, `POST/DELETE /api/componentes/{tipo}/fotos` (HU-14/15) se acordaron por chat (`tipo`, `nombre`, `descripcion`, `tieneContenido`, `fotos[{id,url}]`, `fechaActualizacion`; campo `foto` en el multipart) pero aún no están en `openapi.json` | El front de HU-14/15 usa esos nombres (ver `src/features/content/README.md`); confirmar al exportar el contrato |
| B15 | ~~`POST /api/reportes-avistamiento` aún no usa el `id` del cliente~~ | **Resuelto** (SCRUM-66): el campo `id` del multipart es idempotente. Mismo autor → `200` con el reporte guardado; otro usuario → `409`. La app genera el UUID una vez por formulario y lo reutiliza en reintentos y en la cola offline |

Al resolver una brecha, actualizar esta tabla y el [plan del sprint](../sprints/sprint-01.md).
