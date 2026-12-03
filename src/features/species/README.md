# src/features/species/ — Fichas taxonómicas (HE-03, HU-11)

**Responsabilidad:** consulta pública de la biodiversidad del humedal (listado y detalle) y, para
administradores, su edición y eliminación. Es el ejemplo principal de **una misma interfaz con capacidades
por rol**. También resuelve el escaneo público de HU-11 reutilizando el detalle existente. Diseño: Figma,
HE-3 → "Listar fichas" y "Detalle ficha".

## Historias

| HU | Descripción | Rol | Estado |
|---|---|---|---|
| HU-10 | Listado por categoría (chips con ícono) y detalle | Todos | ✅ Implementado (sin búsqueda: la API aún no la tiene) |
| HU-7 | Crear ficha | Admin+ | ✅ Formulario de `(admin)/species/new` (Figma "Crear ficha"). v2.0: varias fotos, con contrato inferido ([`fichas-varias-fotos.md`](../../../docs/api/fichas-varias-fotos.md)) |
| HU-8 | Editar ficha | Admin+ | ✅ Formulario de `(admin)/species/[taxonID]/edit` (Figma "Editar ficha") |
| HU-9 | Eliminar ficha | Admin+ | Bloqueada: la API no tiene `DELETE` (docs/api B1), por eso el botón no se muestra |
| HU-11 | Escanear QR para consultar la ficha | Todos | Escáner interno implementado; pruebas físicas pendientes |
| HU-11 (gestión QR) | Obtener el PNG de una ficha y guardarlo/compartirlo desde el detalle | Admin y superadmin | Implementado localmente; validación física pendiente |

## Modelo

`Species` (modelo Taxon, Darwin Core): `taxonID` (la API lo envía como `id`), `category` (`bird` | `plant` |
`insect` | `mammal` | `reptile` | `amphibian` | `fungus`), `scientificNameID`, `scientificName`, `vernacularName`,
la jerarquía `kingdom` (`ANIMALIA` | `PLANTAE` | `FUNGI`), `phylum`, `class`, `order`, `family`, `genus`,
`specificEpithet` e `infraspecificEpithet`, y `diet`, `wetlandRole`, `conservationStatus`, `photoUrl` (principal) y
`photos` (todas, en orden). Los campos opcionales son `null` cuando la API los envía vacíos.

- Solo `scientificName` es obligatorio entre los nombres. Sin nombre común, la app muestra el científico (en
  cursiva) como título: `getSpeciesDisplayName`.
- Formulario (HU-7, HU-8): obligatorios categoría, nombre científico, alimentación, rol en el humedal, estado de
  conservación y al menos una foto. El nombre común, el identificador global (`scientificNameID`, texto libre por
  ahora; podría autocompletarse desde GBIF o Catalogue of Life) y la sección **Clasificación taxonómica**
  (reino → filo o división → clase → orden → familia → género → epíteto específico → epíteto infraespecífico) son
  opcionales.
- Detalle: la sección **Clasificación taxonómica** muestra la jerarquía completa en ese orden y el nombre
  científico en cursiva. En plantas y hongos el filo se llama "División". El epíteto infraespecífico y el
  identificador global solo aparecen si se registraron; el identificador se abre como enlace si es una URL.

El rol en el humedal se muestra **solo como texto**: la API aún no clasifica el rol de cada especie.

## Categorías y estados de conservación

- **Chips de categoría (v2.0, SCRUM-53):** Todos, Aves (`AVE`), Plantas (`PLANTA`), Insectos (`INSECTO`),
  Mamíferos (`MAMIFERO`), Reptiles (`REPTIL`), Anfibios (`ANFIBIO`) y Hongos (`HONGO`). La fila se desplaza en
  horizontal. Íconos: `LayoutGrid`, `Bird`, `Sprout`, `Bug`, `PawPrint`, `Turtle`, `Droplets` y `Umbrella`
  (Lucide no tiene rana ni hongo; se validan con diseño). Los valores viven en `SPECIES_CATEGORY_CODES`.
- **Estados de conservación:** los nueve códigos de la API (`EX`, `EW`, `CR`, `EN`, `VU`, `NT`, `LC`, `DD`,
  `NE`) están modelados en `CONSERVATION_STATUSES` con etiqueta y colores. Los siete del diseño usan los
  colores de la leyenda "Riesgo de extinción de especies". `DD` y `NE` no tienen color en el diseño: son
  provisionales y se confirman con diseño.

## Contenido

| Carpeta / archivo | Contenido |
|---|---|
| [`api/`](api/README.md) | `syncSpecies`, `getSpecies`, mapeo DTO → `Species` |
| [`components/`](components/README.md) | Listado, detalle, lector QR, tarjeta, chips y estados de conservación |
| [`hooks/`](hooks/README.md) | `useSpeciesList`, `useSpecies`, resolución aislada de QR |
| [`schemas/`](schemas/README.md) | Validación de `TaxonDto` |
| [`types/`](types/README.md) | `Species`, `SpeciesCategory`, `ConservationStatus` |
| `constants.ts` | `SPECIES_LABELS`, `SPECIES_FORM_LABELS`, `SPECIES_MESSAGES`, filtros, estados y claves de caché |
| `index.ts` | Exporta las pantallas, `SPECIES_LABELS`, `useSpeciesList` y el tipo `Species` (los usa el selector de fichas de las estaciones, HU-13) |

## Visibilidad por rol

| Elemento | Permiso |
|---|---|
| Listado y detalle | `species:read` (todos) |
| Botón **Editar ficha** en el detalle | `species:update` (admin, superadmin) |
| Botón **+** del encabezado del listado y **Nueva ficha** en el menú lateral | `species:create` (admin, superadmin) |

## Mensajes

| Caso | Mensaje |
|---|---|
| HU-10 categoría vacía | `Aún no hay especies registradas en esta categoría.` |
| HU-10 sin fichas (filtro Todos) | `Aún no hay especies registradas.` (local, no viene de una HU) |
| Ficha inexistente (404) | `Esta ficha no existe o ya no está disponible.` (local) |
| Error de carga | `No pudimos cargar las fichas. Revisa tu conexión e inténtalo de nuevo.` (local) |
| HU-21 CA2: sin conexión y sin copia guardada | `Esta información no está disponible sin conexión. Conéctate a internet para descargarla.` |

> HU-11 reutiliza `getSpecies` y la caché de detalle.

## Modo sin conexión (HU-21, ADR-0017)

- La app guarda una **copia local de todas las fichas** (`speciesKeys.catalog()`, tipo `SpeciesCatalog`) junto
  con el cursor de `GET /api/fichas-taxonomicas/sincronizacion`. La primera vez la descarga entera; después
  solo pide lo que cambió (`modificadoDesde`), guarda por `id` y quita los `idsEliminados`. Un `400` por cursor
  inválido repite la descarga completa.
- El listado se lee **siempre** de esa copia, en línea y sin conexión: los chips filtran en el dispositivo y el
  orden es por el nombre que se muestra (el común o, si no tiene, el científico), sin distinguir mayúsculas ni
  tildes. La app no usa el listado paginado
  `GET /api/fichas-taxonomicas`. Al montarse, el listado pide los cambios; las mutaciones invalidan
  `speciesKeys.all` y con eso también.
- `speciesOfflineSource` (exportada en `index.ts`) sincroniza la copia, siembra el detalle de cada ficha y
  devuelve las fotos a descargar (miniatura del listado y todas las fotos del detalle); la llama
  `features/offline` al abrir la app y al reconectar.
- Sin conexión y sin copia, el listado y el detalle muestran el mensaje del CA2.
- El escáner QR, con desconexión confirmada, abre la ficha guardada si existe (HU-11 CA3).
- Las fotos de la API se muestran con `OfflineImage` (archivo local si ya se descargó).
- El modelo Taxon (`id` → `taxonID`, jerarquía, nombre común opcional) subió `OFFLINE_CACHE_BUSTER` a `v2`: la
  sincronización por cambios no habría vuelto a traer las fichas sin modificar con la forma nueva.
# Fichas taxonómicas

Feature de listado, detalle y administración de fichas taxonómicas. El flujo HU-11 vive en
`components/species-qr-scanner-screen.tsx`: solicita permiso de cámara en contexto, procesa solo QR,
valida el esquema `orquideamobileapp://species/{uuid}` y abre el detalle público ya existente. El
parser del contrato QR se mantiene en `utils/parse-species-qr.ts`, con pruebas unitarias junto a él.

El acceso al escáner se expone desde el menú lateral para visitantes y usuarios autenticados. HU-21
sin conexión sigue fuera de alcance: sin red, la app informa que se requiere conexión para consultar.
