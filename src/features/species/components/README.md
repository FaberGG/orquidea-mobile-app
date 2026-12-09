# src/features/species/components/

**Responsabilidad:** pantallas y componentes visuales de las fichas taxonómicas.

| Componente | Descripción | HU | Estado |
|---|---|---|---|
| `SpeciesListScreen` | Chips de categoría + listado de `SpeciesCard`; estados de carga, error y vacío. Sobre la lista, `SpeciesOfflineStatus` (HU-21) | HU-10 | ✅ |
| `SpeciesOfflineStatus` | Progreso "Descargando fichas… x/y" o aviso "Sin conexión: se muestran las fichas descargadas." | HU-21 | ✅ |
| `PhotoUnavailable` | Ocupa el lugar de una foto que no está en el dispositivo cuando no hay conexión | HU-21 | ✅ |
| `CreateSpeciesButton` | Botón **+** del encabezado del listado (lo ven admin y superadmin) | HU-7 | ✅ |
| `ScanSpeciesQrButton` / `SpeciesQrScannerScreen` | Entrada universal desde Inicio y lector con permisos contextuales, validación y navegación a detalle | HU-11 | En implementación; pendiente probar dispositivo |
| `SpeciesDetailScreen` | Hero con las fotos (`SpeciesPhotoCarousel`, contador `1/n`), insignia UICN, **Clasificación taxonómica** (reino → epíteto infraespecífico, nombre científico en cursiva e identificador global), alimentación, rol en el humedal (texto) y acciones con `<Can>` | HU-10, HU-8, HU-9 | ✅ (eliminar deshabilitado) |
| `SpeciesQrExport` | Panel administrativo al final de la ficha: obtener PNG, previsualizar y abrir el menú nativo para guardar/compartir | HU-11 | Pendiente prueba física |
| `SpeciesCreateScreen` | Formulario de alta; vuelve al listado al publicar. Si alguna foto adicional no se subió, lo avisa y ofrece Editar ficha | HU-7 | ✅ |
| `SpeciesEditScreen` | Carga la ficha en el formulario y guarda los cambios (texto, fotos quitadas y fotos nuevas) | HU-8 | ✅ |
| `SpeciesForm` | Formulario compartido: fotos (una o más), identificación (nombre común opcional, nombre científico e identificador global), **Clasificación taxonómica** opcional (reino con chips, filo o división, clase, orden, familia, género y epítetos), ecología y estado de conservación | HU-7, HU-8 | ✅ |
| `pickSpeciesPhotos` | Abre la galería con selección múltiple y valida cada archivo (jpg/png, 10 MB, cupo restante) | HU-7 v2.0 | ✅ (contrato inferido) |
| `SpeciesPhotosField` | Cuadrícula de fotos: la primera es la **Principal**; quitar, agregar y contador `n/10` | HU-7 v2.0 | ✅ (contrato inferido) |
| `SpeciesPhotoCarousel` | Fotos del detalle, deslizables, con contador. Sin conexión, cada foto no descargada muestra `PhotoUnavailable` y no abre el visor (HU-21) | HU-7 v2.0 | ✅ |
| `SpeciesCard` | Tarjeta del listado. Sin nombre común, el título es el nombre científico en cursiva. Sin conexión, si a la ficha le faltan fotos en el dispositivo muestra "Fotos no disponibles sin conexión" (HU-21) | HU-10 | ✅ |
| `CategoryChips` / `ChipButton` / `ConservationBadge` / `ConservationChip` | Piezas del listado y del detalle | HU-10 | ✅ |

`ScanSpeciesQrButton` identifica el acceso al escáner desde Inicio con el ícono `qrCode`.

## Diferencias con el diseño (pendientes de decisión)

- **Autocompletar por nombre científico** ("Auto" en Editar, sugerencias en Crear): no hay fuente de datos en la API. En un sprint futuro el identificador global (`scientificNameID`) podría llenarse buscando la especie en GBIF o Catalogue of Life; por ahora es texto libre.
- **Clasificación taxonómica (modelo Taxon):** reino, filo o división, clase, orden, familia, género, epíteto específico e infraespecífico son opcionales. El reino se elige con chips (Animalia, Plantae, Fungi) y se quita tocándolo de nuevo.
- **Grupo taxonómico** del diseño de Editar: se elige con chips de las siete categorías de la API (aves, plantas, insectos, mamíferos, reptiles, anfibios y hongos).
- **Estados ofrecidos:** CR, EN, VU, NT y LC, como en el diseño. Al editar una ficha con otro estado, ese se conserva.
- **Varias fotos (v2.0):** implementado con el contrato inferido de [`docs/api/fichas-varias-fotos.md`](../../../../docs/api/fichas-varias-fotos.md). No se puede reordenar ni elegir la principal (es la primera).
- **Iconos de botones:** los botones aún no muestran ícono (el componente `Button` no lo admite).
